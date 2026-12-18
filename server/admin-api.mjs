// Sentinel admin API — SQLite database (node:sqlite) holding employees, document images, attendance,
// payroll status, users, sessions and an audit log. Mounted by vite.config.ts in dev and by
// server/index.mjs in production. Needs Node 22+ started with --experimental-sqlite (Node < 22.13).
import { DatabaseSync } from "node:sqlite";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdirSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { decBuf, decStr, encBuf, encStr, hashCode, initKey, isEnc, loadEnv, maskEmail, newCode, otpEmail, sameHash, sendMail } from "./security.mjs";

loadEnv();

/* ───────── Limits (also sent to the browser so the UI shows the same numbers) ───────── */
export const LIMITS = {
  imageMaxBytes: 2 * 1024 * 1024,      // per image, after in-browser compression
  pdfMaxBytes: 5 * 1024 * 1024,        // per PDF
  rawMaxBytes: 15 * 1024 * 1024,       // largest file the browser will accept before compressing
  imageMaxPx: 1600,                    // longest side after compression
  filesPerDoc: 6,                      // e.g. Aadhaar front + back
  employeeMaxBytes: 30 * 1024 * 1024,  // all documents for one employee
  types: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
};
const DOC_TYPES = ["photo", "aadhaar", "pan", "address", "police", "bank", "appointment", "pfForms", "education", "medical", "dl", "experience", "other"];
const DOC_LABEL = { photo: "Photo", aadhaar: "Aadhaar", pan: "PAN", address: "Address-proof", police: "Police-verification", bank: "Bank-cheque-passbook", appointment: "Appointment-letter", pfForms: "PF-Form-2-and-11", education: "Education", medical: "Medical-fitness", dl: "Driving-licence", experience: "Experience-letter", other: "Other" };
const SESSION_HOURS = 12;

/* ───────── Database ───────── */
const DB_PATH = resolve(process.env.ADMIN_DB || "data/sentinel-admin.db");
mkdirSync(dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (email TEXT PRIMARY KEY, name TEXT NOT NULL, role TEXT NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL, must_change INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, email TEXT NOT NULL REFERENCES users(email) ON DELETE CASCADE, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS employees (id TEXT PRIMARY KEY, name TEXT NOT NULL, status TEXT NOT NULL, data TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS doc_meta (employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE, doc_type TEXT NOT NULL, status TEXT NOT NULL, subtype TEXT, expiry TEXT, verified_by TEXT, verified_at TEXT, note TEXT, PRIMARY KEY (employee_id, doc_type));
CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE, doc_type TEXT NOT NULL, name TEXT NOT NULL, mime TEXT NOT NULL, size INTEGER NOT NULL, width INTEGER, height INTEGER, sha256 TEXT NOT NULL, data BLOB NOT NULL, thumb BLOB, uploaded_at TEXT NOT NULL, uploaded_by TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS files_emp ON files(employee_id, doc_type);
CREATE TABLE IF NOT EXISTS attendance (date TEXT NOT NULL, employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE, mark TEXT NOT NULL, PRIMARY KEY (date, employee_id));
CREATE TABLE IF NOT EXISTS paid (month TEXT NOT NULL, employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE, paid_at TEXT NOT NULL, PRIMARY KEY (month, employee_id));
CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL, user TEXT NOT NULL, action TEXT NOT NULL, employee_id TEXT, detail TEXT);
CREATE INDEX IF NOT EXISTS audit_emp ON audit(employee_id, id);
`);

db.exec(`
CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS otps (id TEXT PRIMARY KEY, purpose TEXT NOT NULL, subject TEXT NOT NULL, target TEXT, code_hash TEXT NOT NULL, expires INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, sent_at INTEGER NOT NULL, data TEXT);
`);
try { db.exec("ALTER TABLE users ADD COLUMN otp_email TEXT"); } catch { /* already there */ }
const KEY_FILE = initKey(DB_PATH);

/* Sensitive fields are encrypted inside the employee record; documents are encrypted as blobs. */
const SECRET_FIELDS = ["aadhaar", "accountNo"];
const SERVER_FIELDS = ["emailVerifiedAt", "emailVerifiedValue", "phoneVerifiedAt", "phoneVerifiedValue", "phoneVerifyMethod"];
(function migrate() {
  for (const f of db.prepare("SELECT id, data, thumb FROM files").all()) {
    if (isEnc(Buffer.from(f.data))) continue;
    db.prepare("UPDATE files SET data=?, thumb=? WHERE id=?").run(encBuf(Buffer.from(f.data)), f.thumb ? encBuf(Buffer.from(f.thumb)) : null, f.id);
  }
  for (const row of db.prepare("SELECT id, data FROM employees").all()) {
    const d = JSON.parse(row.data); let changed = false;
    for (const k of SECRET_FIELDS) if (d[k] && !String(d[k]).startsWith("enc1:")) { d[k] = encStr(d[k]); changed = true; }
    if (changed) db.prepare("UPDATE employees SET data=? WHERE id=?").run(JSON.stringify(d), row.id);
  }
})();

const getSetting = (k) => db.prepare("SELECT v FROM settings WHERE k = ?").get(k)?.v ?? null;
const setSetting = (k, v) => db.prepare("INSERT INTO settings VALUES (?,?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").run(k, v);
function smtpConfig() {
  if (process.env.SMTP_USER && process.env.SMTP_PASS) return { host: process.env.SMTP_HOST || "smtp.gmail.com", port: +(process.env.SMTP_PORT || 465), user: process.env.SMTP_USER, pass: process.env.SMTP_PASS, from: process.env.MAIL_FROM || process.env.SMTP_USER, secure: process.env.SMTP_SECURE !== "false", source: "env" };
  const v = getSetting("smtp"); if (!v) return null;
  const c = JSON.parse(v); return { ...c, pass: decStr(c.pass), source: "settings" };
}
const twoFactorOn = () => !!smtpConfig() && process.env.ADMIN_2FA !== "off" && getSetting("twofa") !== "off";

/* One-time codes: hashed, 10-minute expiry, 5 attempts, 30 s between resends. */
async function issueOtp({ purpose, subject, to, data = null, label }) {
  const smtp = smtpConfig();
  const id = randomBytes(16).toString("hex"); const code = newCode();
  if (to && to.includes("@")) {
    if (!smtp) throw new HttpError(400, "Email is not set up. Add a Gmail sender in Settings → Email & two-step login.");
    try { await sendMail(smtp, { to, subject: `Sentinel ${label} code: ${code}`, ...otpEmail(code, label) }); }
    catch (e) { throw new HttpError(502, `Couldn't send the code: ${e.message}`); }
  }
  db.prepare("DELETE FROM otps WHERE expires < ?").run(Date.now());
  db.prepare("INSERT INTO otps VALUES (?,?,?,?,?,?,0,?,?)").run(id, purpose, subject, to || null, hashCode(id, code), Date.now() + 10 * 60e3, Date.now(), data ? JSON.stringify(data) : null);
  return { id, code };
}
function checkOtp(id, purpose, code) {
  const o = db.prepare("SELECT * FROM otps WHERE id = ? AND purpose = ?").get(String(id || ""), purpose);
  if (!o || o.expires < Date.now()) throw new HttpError(400, "This code has expired. Request a new one.");
  if (o.attempts >= 5) { db.prepare("DELETE FROM otps WHERE id = ?").run(o.id); throw new HttpError(429, "Too many wrong codes. Request a new one."); }
  if (!/^\d{6}$/.test(String(code || "")) || !sameHash(o.code_hash, hashCode(o.id, String(code)))) {
    db.prepare("UPDATE otps SET attempts = attempts + 1 WHERE id = ?").run(o.id);
    throw new HttpError(400, `Wrong code. ${4 - o.attempts} ${4 - o.attempts === 1 ? "try" : "tries"} left.`);
  }
  db.prepare("DELETE FROM otps WHERE id = ?").run(o.id);
  return o;
}
function startSession(req, res, u, remember) {
  const token = randomBytes(32).toString("hex");
  const hours = remember ? 24 * 14 : SESSION_HOURS;
  db.prepare("DELETE FROM sessions WHERE expires < ?").run(Date.now());
  db.prepare("INSERT INTO sessions VALUES (?,?,?)").run(token, u.email, Date.now() + hours * 3600e3);
  audit(u.email, "Signed in", null, twoFactorOn() ? "with email code" : "password only");
  return send(res, 200, { email: u.email, name: u.name, role: u.role, mustChange: !!u.must_change }, {
    "Set-Cookie": `snt_sid=${token}; HttpOnly; SameSite=Strict; Path=/api/admin${remember ? `; Max-Age=${hours * 3600}` : ""}${secureFlag(req)}`,
  });
}

const hashPw = (pw, salt) => scryptSync(pw, salt, 64).toString("hex");
if (!db.prepare("SELECT 1 FROM users LIMIT 1").get()) {
  const salt = randomBytes(16).toString("hex");
  const pw = process.env.ADMIN_PASSWORD || "Sentinel@2026";
  db.prepare("INSERT INTO users (email,name,role,salt,hash,must_change,created_at) VALUES (?,?,?,?,?,?,?)").run("admin@sentinelifm.com", "Rajendra Thakkar", "CEO", salt, hashPw(pw, salt), process.env.ADMIN_PASSWORD ? 0 : 1, now());
}

function now() { return new Date().toISOString(); }
const audit = (user, action, emp = null, detail = "") => db.prepare("INSERT INTO audit (at,user,action,employee_id,detail) VALUES (?,?,?,?,?)").run(now(), user, action, emp, detail);

/* ───────── HTTP helpers ───────── */
class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const send = (res, status, body, headers = {}) => {
  const isBuf = Buffer.isBuffer(body);
  res.writeHead(status, { "Content-Type": isBuf ? "application/octet-stream" : "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers });
  res.end(isBuf ? body : JSON.stringify(body));
};
async function readBody(req, max) {
  const chunks = []; let n = 0;
  for await (const c of req) { n += c.length; if (n > max) throw new HttpError(413, "Upload too large"); chunks.push(c); }
  return Buffer.concat(chunks);
}
const json = async (req) => { const b = await readBody(req, 2 * 1024 * 1024); try { return b.length ? JSON.parse(b.toString("utf8")) : {}; } catch { throw new HttpError(400, "Invalid JSON"); } };
const cookies = (req) => Object.fromEntries((req.headers.cookie || "").split(";").map((c) => c.trim().split("=")).filter((p) => p[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join("="))]));
const secureFlag = (req) => (req.headers["x-forwarded-proto"] === "https" || req.socket?.encrypted ? "; Secure" : "");

function sniff(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP") return "image/webp";
  if (buf.subarray(0, 5).toString("latin1") === "%PDF-") return "application/pdf";
  return null;
}
const ext = (mime) => ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" })[mime] || "bin";
const safe = (s) => String(s).normalize("NFKD").replace(/[^\w.-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "file";

/* ───────── Login rate limit ───────── */
const attempts = new Map();
function checkRate(ip) {
  const a = attempts.get(ip);
  if (a && a.until > Date.now()) throw new HttpError(429, `Too many attempts. Try again in ${Math.ceil((a.until - Date.now()) / 60000)} min.`);
}
function failRate(ip) {
  const a = attempts.get(ip) || { n: 0, until: 0 };
  a.n += 1; if (a.n >= 5) { a.until = Date.now() + 15 * 60000; a.n = 0; }
  attempts.set(ip, a);
}

/* ───────── Data assembly ───────── */
function employeeDocs(id) {
  const docs = {};
  for (const m of db.prepare("SELECT * FROM doc_meta WHERE employee_id = ?").all(id)) {
    docs[m.doc_type] = { files: [], status: m.status, subtype: m.subtype || undefined, expiry: m.expiry || undefined, verifiedBy: m.verified_by || undefined, verifiedAt: m.verified_at || undefined, note: m.note || undefined };
  }
  for (const f of db.prepare("SELECT id,doc_type,name,mime,size,width,height,uploaded_at,uploaded_by FROM files WHERE employee_id = ? ORDER BY uploaded_at").all(id)) {
    (docs[f.doc_type] ||= { files: [], status: "uploaded" }).files.push({ key: f.id, name: f.name, size: f.size, mime: f.mime, at: f.uploaded_at, by: f.uploaded_by, w: f.width || undefined, h: f.height || undefined });
  }
  for (const k of Object.keys(docs)) if (!docs[k].files.length) delete docs[k];
  return docs;
}
const maskVal = (v) => (v ? "X".repeat(Math.max(0, v.length - 4)) + v.slice(-4) : "");
/** Full decrypted record (server-side only). */
const rawEmployee = (id) => {
  const r = db.prepare("SELECT data FROM employees WHERE id = ?").get(id);
  if (!r) return null;
  const d = JSON.parse(r.data);
  for (const k of SECRET_FIELDS) d[k] = decStr(d[k]);
  return d;
};
/** What the browser gets: Aadhaar and account number masked (full value only via /reveal, which is logged). */
const getEmployee = (id) => {
  const d = rawEmployee(id); if (!d) return null;
  for (const k of SECRET_FIELDS) d[k] = maskVal(d[k]);
  return { ...d, docs: employeeDocs(id) };
};
const digits = (v) => String(v || "").replace(/\D/g, "");
const DUP_FIELDS = [["aadhaar", "Aadhaar"], ["pan", "PAN"], ["uan", "PF UAN"], ["esic", "ESIC number"], ["accountNo", "Bank account"]];
const norm = (k, v) => (k === "pan" ? String(v || "").toUpperCase().trim() : digits(v));
function duplicates() {
  const all = db.prepare("SELECT id FROM employees").all().map((r) => rawEmployee(r.id));
  const out = [];
  for (const [k, label] of [...DUP_FIELDS, ["phone", "Mobile number"]]) {
    const map = new Map();
    for (const e of all) { const v = k === "phone" ? digits(e.phone).slice(-10) : norm(k, e[k]); if (v.length >= 6) map.set(v, [...(map.get(v) || []), { id: e.id, name: e.name }]); }
    for (const [v, list] of map) if (list.length > 1) out.push({ field: label, value: k === "pan" ? v : "••••" + v.slice(-4), employees: list });
  }
  return out;
}
function storage() {
  const f = db.prepare("SELECT COUNT(*) n, COALESCE(SUM(size),0) bytes FROM files").get();
  const e = db.prepare("SELECT COUNT(*) n FROM employees").get();
  let dbBytes = 0; for (const f of [DB_PATH, DB_PATH + "-wal"]) { try { dbBytes += statSync(f).size; } catch { /* none */ } }
  return { files: f.n, fileBytes: f.bytes, employees: e.n, dbBytes, dbPath: DB_PATH };
}
const empBytes = (id) => db.prepare("SELECT COALESCE(SUM(size),0) b FROM files WHERE employee_id = ?").get(id).b;

function saveEmployee(e, user) {
  if (!/^SNT-\d{4,}$/.test(e.id || "")) throw new HttpError(400, "Invalid employee ID");
  if (!e.name || String(e.name).trim().length < 2) throw new HttpError(400, "Name is required");
  const { docs, ...data } = e; // documents are stored in their own tables
  const prev = rawEmployee(e.id);
  const exists = !!prev;
  for (const k of SECRET_FIELDS) if (/^X+\d{0,4}$/.test(String(data[k] || "")) && prev) data[k] = prev[k]; // unchanged masked value
  for (const k of SERVER_FIELDS) data[k] = prev?.[k] || "";
  if (prev && digits(prev.phone) !== digits(data.phone)) { data.phoneVerifiedAt = ""; data.phoneVerifyMethod = ""; }
  if (prev && String(prev.email || "").toLowerCase() !== String(data.email || "").toLowerCase()) data.emailVerifiedAt = "";
  for (const [k, label] of DUP_FIELDS) {
    const v = norm(k, data[k]); if (v.length < 6) continue;
    for (const r of db.prepare("SELECT id FROM employees WHERE id <> ?").all(e.id)) {
      const o = rawEmployee(r.id);
      if (norm(k, o[k]) === v) throw new HttpError(409, `${label} ${k === "pan" ? v : "ending " + v.slice(-4)} is already used by ${o.id} ${o.name}. Each employee must have their own.`);
    }
  }
  for (const k of SECRET_FIELDS) data[k] = encStr(data[k]);
  if (exists) db.prepare("UPDATE employees SET name=?, status=?, data=?, updated_at=? WHERE id=?").run(data.name, data.status, JSON.stringify(data), now(), e.id);
  else db.prepare("INSERT INTO employees VALUES (?,?,?,?,?,?)").run(e.id, data.name, data.status, JSON.stringify(data), now(), now());
  audit(user, exists ? "Updated details" : "Created employee", e.id, data.name);
}

/* ───────── ZIP (store, no compression — images/PDFs are already compressed) ───────── */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(entries) {
  const parts = [], central = []; let off = 0;
  const d = new Date(); const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1); const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  for (const { name, data } of entries) {
    const n = Buffer.from(name, "utf8"); const crc = crc32(data);
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(0, 8); h.writeUInt16LE(time, 10); h.writeUInt16LE(date, 12); h.writeUInt32LE(crc, 14); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(n.length, 26); h.writeUInt16LE(0, 28);
    parts.push(h, n, data);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(0, 10); c.writeUInt16LE(time, 12); c.writeUInt16LE(date, 14); c.writeUInt32LE(crc, 16); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(data.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(off, 42);
    central.push(c, n);
    off += 30 + n.length + data.length;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(off, 16);
  return Buffer.concat([...parts, cd, end]);
}
const csv = (rows) => { if (!rows.length) return ""; const cols = Object.keys(rows[0]); const q = (v) => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }; return "﻿" + [cols.join(","), ...rows.map((r) => cols.map((c) => q(r[c])).join(","))].join("\r\n"); };
const maskA = (v) => (v ? "XXXX XXXX " + String(v).slice(-4) : "");

function employeeSheet(e) {
  const L = [
    ["Employee ID", e.id], ["Name", e.name], ["Gender", e.gender === "F" ? "Female" : "Male"], ["Date of birth", e.dob], ["Father / husband", e.fatherName],
    ["Marital status", e.maritalStatus], ["Blood group", e.bloodGroup], ["Mobile", e.phone], ["Alternate mobile", e.altPhone], ["Email", e.email],
    ["Current address", e.currentAddress], ["Permanent address", e.permanentAddress], ["Service", e.service], ["Designation", e.role], ["Site", e.site],
    ["Date of joining", e.joined], ["Status", e.status], ["Monthly gross", e.gross], ["Monthly basic", e.basic],
    ["Aadhaar", maskA(e.aadhaar)], ["PAN", e.pan], ["Voter ID", e.voterId], ["Driving licence", e.dlNumber], ["DL valid till", e.dlExpiry],
    ["PF UAN", e.uan], ["ESIC IP", e.esic], ["Police verified", e.policeVerified ? "Yes" : "No"], ["PV certificate", e.pvCertNo], ["PV station", e.pvStation], ["PV valid till", e.pvExpiry],
    ["Bank", e.bankName], ["Account no.", e.accountNo ? "XXXX" + String(e.accountNo).slice(-4) : ""], ["IFSC", e.ifsc],
    ["Emergency contact", `${e.emergencyName || ""} (${e.emergencyRelation || ""}) ${e.emergencyPhone || ""}`.trim()], ["Nominee", `${e.nomineeName || ""} (${e.nomineeRelation || ""})`],
  ];
  return csv(L.map(([Field, Value]) => ({ Field, Value: Value ?? "" })));
}
function employeeZipEntries(e, prefix = "") {
  const folder = `${prefix}${e.id}_${safe(e.name)}/`;
  const out = [{ name: `${folder}00_Employee-details.csv`, data: Buffer.from(employeeSheet(e), "utf8") }];
  const files = db.prepare("SELECT doc_type,name,mime,data FROM files WHERE employee_id = ? ORDER BY doc_type, uploaded_at").all(e.id);
  const count = {};
  const checklist = [];
  for (const f of files) {
    const i = (count[f.doc_type] = (count[f.doc_type] || 0) + 1);
    const idx = String(DOC_TYPES.indexOf(f.doc_type) + 1).padStart(2, "0");
    out.push({ name: `${folder}${idx}_${DOC_LABEL[f.doc_type] || f.doc_type}${i > 1 ? `_${i}` : ""}.${ext(f.mime)}`, data: decBuf(f.data) });
  }
  for (const t of DOC_TYPES) {
    const d = e.docs[t];
    checklist.push({ Document: DOC_LABEL[t], Files: d ? d.files.length : 0, Status: d ? d.status : "missing", "Valid till": d?.expiry || "", "Verified by": d?.verifiedBy || "", "Verified on": d?.verifiedAt?.slice(0, 10) || "", Note: d?.note || "" });
  }
  out.push({ name: `${folder}00_Document-checklist.csv`, data: Buffer.from(csv(checklist), "utf8") });
  return out;
}

/* ───────── Router ───────── */
export async function handle(req, res) {
  const url = new URL(req.url, "http://local");
  const path = url.pathname.replace(/^\/api\/admin/, "") || "/";
  const ip = req.socket?.remoteAddress || "local";
  try {
    // Public: login
    if (path === "/login" && req.method === "POST") {
      checkRate(ip);
      const { email = "", password = "", remember = false } = await json(req);
      const u = db.prepare("SELECT * FROM users WHERE email = ?").get(String(email).trim().toLowerCase());
      const ok = u && timingSafeEqual(Buffer.from(hashPw(String(password), u.salt), "hex"), Buffer.from(u.hash, "hex"));
      if (!ok) { failRate(ip); throw new HttpError(401, "Incorrect email or password."); }
      attempts.delete(ip);
      if (twoFactorOn()) {
        const to = u.otp_email || u.email;
        const { id } = await issueOtp({ purpose: "login", subject: u.email, to, data: { remember }, label: "sign-in" });
        audit(u.email, "Sign-in code sent", null, maskEmail(to));
        return send(res, 200, { otp: true, challenge: id, sentTo: maskEmail(to) });
      }
      return startSession(req, res, u, remember);
    }
    if (path === "/login/verify" && req.method === "POST") {
      checkRate(ip);
      const { challenge, code } = await json(req);
      let o;
      try { o = checkOtp(challenge, "login", code); } catch (e) { failRate(ip); throw e; }
      const u = db.prepare("SELECT * FROM users WHERE email = ?").get(o.subject);
      return startSession(req, res, u, !!JSON.parse(o.data || "{}").remember);
    }
    if (path === "/login/resend" && req.method === "POST") {
      const { challenge } = await json(req);
      const o = db.prepare("SELECT * FROM otps WHERE id = ? AND purpose = 'login'").get(String(challenge || ""));
      if (!o) throw new HttpError(400, "Sign in again to get a new code.");
      if (Date.now() - o.sent_at < 30000) throw new HttpError(429, "Please wait 30 seconds before asking for another code.");
      db.prepare("DELETE FROM otps WHERE id = ?").run(o.id);
      const { id } = await issueOtp({ purpose: "login", subject: o.subject, to: o.target, data: JSON.parse(o.data || "{}"), label: "sign-in" });
      return send(res, 200, { otp: true, challenge: id, sentTo: maskEmail(o.target) });
    }

    // Everything else needs a session
    const sid = cookies(req).snt_sid;
    const s = sid && db.prepare("SELECT s.email, s.expires, u.name, u.role, u.must_change FROM sessions s JOIN users u ON u.email = s.email WHERE s.token = ?").get(sid);
    if (!s || s.expires < Date.now()) throw new HttpError(401, "Please sign in.");
    const user = s.name;

    if (path === "/me") return send(res, 200, { email: s.email, name: s.name, role: s.role, mustChange: !!s.must_change, twoFactor: twoFactorOn(), emailReady: !!smtpConfig() });

    /* ── Settings: Gmail sender + two-step login ── */
    if (path === "/settings" && req.method === "GET") {
      const c = smtpConfig(); const u = db.prepare("SELECT otp_email FROM users WHERE email = ?").get(s.email);
      return send(res, 200, { smtp: c ? { user: c.user, host: c.host, port: c.port, source: c.source } : null, otpEmail: u?.otp_email || s.email, twoFactor: twoFactorOn(), keyFile: KEY_FILE });
    }
    if (path === "/settings/smtp" && req.method === "PUT") {
      const { user: gmail, pass } = await json(req);
      const cfg = { host: "smtp.gmail.com", port: 465, user: String(gmail || "").trim().toLowerCase(), pass: String(pass || "").replace(/\s/g, ""), secure: true };
      if (!/^\S+@\S+\.\S+$/.test(cfg.user)) throw new HttpError(400, "Enter the Gmail address that will send the codes.");
      if (cfg.pass.length !== 16) throw new HttpError(400, "A Gmail App Password is 16 letters (spaces don't matter).");
      try { await sendMail(cfg, { to: cfg.user, subject: "Sentinel IFM — email is connected", text: "Your Sentinel admin can now send sign-in and verification codes from this address.", html: "<p>Your Sentinel admin can now send sign-in and verification codes from this address.</p>" }); }
      catch (e) { throw new HttpError(400, e.message); }
      setSetting("smtp", JSON.stringify({ ...cfg, pass: encStr(cfg.pass) }));
      audit(user, "Connected Gmail sender", null, cfg.user);
      return send(res, 200, { ok: true });
    }
    if (path === "/settings/smtp" && req.method === "DELETE") { db.prepare("DELETE FROM settings WHERE k = 'smtp'").run(); audit(user, "Disconnected Gmail sender"); return send(res, 200, { ok: true }); }
    if (path === "/settings/twofa" && req.method === "PUT") {
      const { on } = await json(req); setSetting("twofa", on ? "on" : "off"); audit(user, on ? "Turned on two-step login" : "Turned off two-step login"); return send(res, 200, { twoFactor: twoFactorOn() });
    }
    if (path === "/settings/otp-email/start" && req.method === "POST") {
      const { email } = await json(req);
      if (!/^\S+@\S+\.\S+$/.test(String(email || ""))) throw new HttpError(400, "Enter a valid email address.");
      const { id } = await issueOtp({ purpose: "otp-email", subject: s.email, to: String(email).trim().toLowerCase(), label: "verification" });
      return send(res, 200, { challenge: id, sentTo: maskEmail(email) });
    }
    if (path === "/settings/otp-email/confirm" && req.method === "POST") {
      const { challenge, code } = await json(req);
      const o = checkOtp(challenge, "otp-email", code);
      db.prepare("UPDATE users SET otp_email = ? WHERE email = ?").run(o.target, s.email);
      audit(user, "Changed sign-in code email", null, maskEmail(o.target));
      return send(res, 200, { ok: true, otpEmail: o.target });
    }

    /* ── Sensitive values: full Aadhaar / account number, logged ── */
    if (path === "/reveal" && req.method === "POST") {
      const { id, field } = await json(req);
      if (!SECRET_FIELDS.includes(field)) throw new HttpError(400, "Not a protected field");
      const e = rawEmployee(String(id)); if (!e) throw new HttpError(404, "Employee not found");
      audit(user, field === "aadhaar" ? "Viewed full Aadhaar number" : "Viewed full bank account number", e.id);
      return send(res, 200, { value: e[field] || "" });
    }
    if (path === "/checks") return send(res, 200, { duplicates: duplicates() });

    /* ── Employee contact verification (OTP) ── */
    let vm;
    if ((vm = path.match(/^\/employees\/(SNT-\d+)\/verify\/(email|phone)\/(start|confirm)$/)) && req.method === "POST") {
      const [, id, kind, step] = vm;
      const e = rawEmployee(id); if (!e) throw new HttpError(404, "Employee not found");
      if (step === "start") {
        if (kind === "email") {
          if (!e.email) throw new HttpError(400, "Add the employee's email address first.");
          const { id: ch } = await issueOtp({ purpose: "emp-email", subject: id, to: e.email, label: "verification" });
          audit(user, "Sent email verification code", id, maskEmail(e.email));
          return send(res, 200, { challenge: ch, sentTo: maskEmail(e.email) });
        }
        const ph = digits(e.phone).slice(-10);
        if (ph.length !== 10) throw new HttpError(400, "Add a valid 10-digit mobile number first.");
        const { id: ch, code } = await issueOtp({ purpose: "emp-phone", subject: id, to: ph, label: "verification" });
        audit(user, "Created phone verification code", id, "via WhatsApp");
        const text = `Sentinel IFM: your verification code is ${code}. Please tell this code to the Sentinel office. It expires in 10 minutes.`;
        return send(res, 200, { challenge: ch, whatsapp: `https://wa.me/91${ph}?text=${encodeURIComponent(text)}`, sentTo: `+91 ••••••${ph.slice(-4)}` });
      }
      const { challenge, code } = await json(req);
      checkOtp(challenge, kind === "email" ? "emp-email" : "emp-phone", code);
      const raw = JSON.parse(db.prepare("SELECT data FROM employees WHERE id = ?").get(id).data);
      if (kind === "email") Object.assign(raw, { emailVerifiedAt: now(), emailVerifiedValue: e.email });
      else Object.assign(raw, { phoneVerifiedAt: now(), phoneVerifiedValue: digits(e.phone).slice(-10), phoneVerifyMethod: "WhatsApp OTP" });
      db.prepare("UPDATE employees SET data = ?, updated_at = ? WHERE id = ?").run(JSON.stringify(raw), now(), id);
      audit(user, kind === "email" ? "Email verified by OTP" : "Mobile verified by OTP", id);
      return send(res, 200, getEmployee(id));
    }
    if (path === "/logout" && req.method === "POST") {
      db.prepare("DELETE FROM sessions WHERE token = ?").run(sid);
      return send(res, 200, { ok: true }, { "Set-Cookie": "snt_sid=; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=0" });
    }
    if (path === "/password" && req.method === "POST") {
      const { current, next } = await json(req);
      const u = db.prepare("SELECT * FROM users WHERE email = ?").get(s.email);
      if (hashPw(String(current || ""), u.salt) !== u.hash) throw new HttpError(400, "Current password is wrong.");
      if (!next || next.length < 10 || !/[A-Z]/.test(next) || !/[a-z]/.test(next) || !/\d/.test(next)) throw new HttpError(400, "Use at least 10 characters with upper case, lower case and a number.");
      const salt = randomBytes(16).toString("hex");
      db.prepare("UPDATE users SET salt=?, hash=?, must_change=0 WHERE email=?").run(salt, hashPw(next, salt), s.email);
      db.prepare("DELETE FROM sessions WHERE email = ? AND token <> ?").run(s.email, sid);
      audit(user, "Changed password");
      return send(res, 200, { ok: true });
    }

    if (path === "/state" && req.method === "GET") {
      const employees = db.prepare("SELECT id FROM employees ORDER BY id").all().map((r) => getEmployee(r.id));
      const since = new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 10);
      const attendance = {};
      for (const a of db.prepare("SELECT * FROM attendance WHERE date >= ?").all(since)) (attendance[a.date] ||= {})[a.employee_id] = a.mark;
      const paid = {};
      for (const p of db.prepare("SELECT * FROM paid").all()) (paid[p.month] ||= []).push(p.employee_id);
      return send(res, 200, { employees, attendance, paid, limits: LIMITS, storage: storage() });
    }
    if (path === "/storage") return send(res, 200, { ...storage(), limits: LIMITS });

    let m;
    // Employees
    if ((m = path.match(/^\/employees\/(SNT-\d+)$/))) {
      if (req.method === "PUT") { const e = await json(req); if (e.id !== m[1]) throw new HttpError(400, "ID mismatch"); saveEmployee(e, user); return send(res, 200, getEmployee(m[1])); }
      if (req.method === "DELETE") { const r = db.prepare("SELECT name FROM employees WHERE id = ?").get(m[1]); db.prepare("DELETE FROM employees WHERE id = ?").run(m[1]); audit(user, "Deleted employee", m[1], r?.name || ""); return send(res, 200, { ok: true }); }
    }
    if (path === "/employees/status" && req.method === "POST") {
      const { ids = [], status } = await json(req);
      if (!["Active", "On leave", "Inactive"].includes(status)) throw new HttpError(400, "Bad status");
      for (const id of ids) {
        const r = db.prepare("SELECT data FROM employees WHERE id = ?").get(id); if (!r) continue;
        const d = { ...JSON.parse(r.data), status };
        db.prepare("UPDATE employees SET status=?, data=?, updated_at=? WHERE id=?").run(status, JSON.stringify(d), now(), id);
        audit(user, `Status → ${status}`, id);
      }
      return send(res, 200, { ok: true });
    }
    if (path === "/import" && req.method === "POST") {
      const { employees = [], attendance = {}, replace = false } = await json(req);
      db.exec("BEGIN");
      try {
        if (replace) { db.exec("DELETE FROM employees; DELETE FROM audit;"); }
        for (const e of employees) saveEmployee(e, user);
        const ins = db.prepare("INSERT OR REPLACE INTO attendance VALUES (?,?,?)");
        for (const [date, day] of Object.entries(attendance)) for (const [id, mark] of Object.entries(day)) ins.run(date, id, mark);
        db.exec("COMMIT");
      } catch (err) { db.exec("ROLLBACK"); throw err; }
      audit(user, replace ? "Loaded sample data" : "Imported employees", null, `${employees.length} employees`);
      return send(res, 200, { ok: true });
    }

    // Attendance & payroll
    if (path === "/attendance" && req.method === "PUT") {
      const { date, ids = [], mark } = await json(req);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) throw new HttpError(400, "Bad date");
      for (const id of ids) {
        if (mark) { if (!["P", "A", "L", "H"].includes(mark)) throw new HttpError(400, "Bad mark"); db.prepare("INSERT OR REPLACE INTO attendance VALUES (?,?,?)").run(date, id, mark); }
        else db.prepare("DELETE FROM attendance WHERE date = ? AND employee_id = ?").run(date, id);
      }
      return send(res, 200, { ok: true });
    }
    if (path === "/paid" && req.method === "PUT") {
      const { month, ids = [], on } = await json(req);
      if (!/^\d{4}-\d{2}$/.test(month || "")) throw new HttpError(400, "Bad month");
      for (const id of ids) on ? db.prepare("INSERT OR IGNORE INTO paid VALUES (?,?,?)").run(month, id, now()) : db.prepare("DELETE FROM paid WHERE month = ? AND employee_id = ?").run(month, id);
      audit(user, on ? "Marked salary paid" : "Marked salary pending", ids.length === 1 ? ids[0] : null, `${month} · ${ids.length} employee(s)`);
      return send(res, 200, { ok: true });
    }

    // Documents
    if ((m = path.match(/^\/docs\/(SNT-\d+)\/(\w+)$/))) {
      const [, id, type] = m;
      if (!DOC_TYPES.includes(type)) throw new HttpError(400, "Unknown document type");
      if (!db.prepare("SELECT 1 FROM employees WHERE id = ?").get(id)) throw new HttpError(404, "Employee not found");

      if (req.method === "POST") {
        const buf = await readBody(req, LIMITS.pdfMaxBytes + 1024 * 1024);
        const fd = await new Request("http://local", { method: "POST", headers: { "content-type": req.headers["content-type"] || "" }, body: buf }).formData();
        const file = fd.get("file");
        if (!file || typeof file === "string") throw new HttpError(400, "No file");
        const data = Buffer.from(await file.arrayBuffer());
        const mime = sniff(data);
        if (!mime || !LIMITS.types.includes(mime)) throw new HttpError(415, `${file.name}: only JPG, PNG, WEBP or PDF files are allowed.`);
        const max = mime === "application/pdf" ? LIMITS.pdfMaxBytes : LIMITS.imageMaxBytes;
        if (data.length > max) throw new HttpError(413, `${file.name} is ${(data.length / 1048576).toFixed(1)} MB — the limit is ${max / 1048576} MB for ${mime === "application/pdf" ? "PDFs" : "images"}.`);
        const existing = db.prepare("SELECT COUNT(*) n FROM files WHERE employee_id = ? AND doc_type = ?").get(id, type).n;
        if (type !== "photo" && existing >= LIMITS.filesPerDoc) throw new HttpError(409, `Maximum ${LIMITS.filesPerDoc} files per document. Remove one first.`);
        if (empBytes(id) + data.length > LIMITS.employeeMaxBytes) throw new HttpError(413, `This employee's documents would exceed ${LIMITS.employeeMaxBytes / 1048576} MB. Remove old files first.`);
        const sha = createHash("sha256").update(data).digest("hex");
        if (db.prepare("SELECT 1 FROM files WHERE employee_id = ? AND doc_type = ? AND sha256 = ?").get(id, type, sha)) throw new HttpError(409, `${file.name} is already uploaded here.`);
        const thumbF = fd.get("thumb");
        let thumb = null;
        if (thumbF && typeof thumbF !== "string") { const t = Buffer.from(await thumbF.arrayBuffer()); if (t.length < 200 * 1024 && sniff(t)?.startsWith("image/")) thumb = t; }
        const w = parseInt(String(fd.get("width") || "")) || null, h = parseInt(String(fd.get("height") || "")) || null;

        db.exec("BEGIN");
        try {
          if (type === "photo") db.prepare("DELETE FROM files WHERE employee_id = ? AND doc_type = 'photo'").run(id);
          const fid = randomBytes(12).toString("hex");
          db.prepare("INSERT INTO files VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)").run(fid, id, type, String(file.name).slice(0, 120), mime, data.length, w, h, sha, encBuf(data), thumb ? encBuf(thumb) : null, now(), user);
          db.prepare("INSERT INTO doc_meta (employee_id, doc_type, status) VALUES (?,?,'uploaded') ON CONFLICT(employee_id, doc_type) DO UPDATE SET status='uploaded', verified_by=NULL, verified_at=NULL, note=NULL").run(id, type);
          db.exec("COMMIT");
        } catch (err) { db.exec("ROLLBACK"); throw err; }
        audit(user, "Uploaded document", id, `${DOC_LABEL[type]} · ${file.name} · ${(data.length / 1024).toFixed(0)} KB`);
        return send(res, 200, getEmployee(id));
      }
      if (req.method === "PATCH") {
        const b = await json(req);
        const cur = db.prepare("SELECT * FROM doc_meta WHERE employee_id = ? AND doc_type = ?").get(id, type);
        if (!cur) throw new HttpError(404, "Upload a file first");
        const next = { ...cur };
        if (b.status === "verified") Object.assign(next, { status: "verified", verified_by: user, verified_at: now(), note: null });
        if (b.status === "rejected") Object.assign(next, { status: "rejected", verified_by: null, verified_at: null, note: String(b.note || "Not acceptable").slice(0, 200) });
        if ("subtype" in b) next.subtype = b.subtype || null;
        if ("expiry" in b) next.expiry = b.expiry || null;
        db.prepare("UPDATE doc_meta SET status=?, subtype=?, expiry=?, verified_by=?, verified_at=?, note=? WHERE employee_id=? AND doc_type=?").run(next.status, next.subtype, next.expiry, next.verified_by, next.verified_at, next.note, id, type);
        if (type === "police") {
          const r = db.prepare("SELECT data FROM employees WHERE id = ?").get(id);
          const d = { ...JSON.parse(r.data), policeVerified: next.status === "verified", pvExpiry: next.expiry || JSON.parse(r.data).pvExpiry || "" };
          db.prepare("UPDATE employees SET data=?, updated_at=? WHERE id=?").run(JSON.stringify(d), now(), id);
        }
        if (b.status) audit(user, b.status === "verified" ? "Verified document" : "Rejected document", id, `${DOC_LABEL[type]}${b.note ? ` · ${b.note}` : ""}`);
        return send(res, 200, getEmployee(id));
      }
    }
    if ((m = path.match(/^\/files\/([a-f0-9]{24})$/))) {
      const f = db.prepare("SELECT * FROM files WHERE id = ?").get(m[1]);
      if (!f) throw new HttpError(404, "File not found");
      if (req.method === "DELETE") {
        db.prepare("DELETE FROM files WHERE id = ?").run(f.id);
        if (!db.prepare("SELECT 1 FROM files WHERE employee_id = ? AND doc_type = ?").get(f.employee_id, f.doc_type)) db.prepare("DELETE FROM doc_meta WHERE employee_id = ? AND doc_type = ?").run(f.employee_id, f.doc_type);
        audit(user, "Deleted document", f.employee_id, `${DOC_LABEL[f.doc_type]} · ${f.name}`);
        return send(res, 200, getEmployee(f.employee_id));
      }
      const thumb = url.searchParams.has("thumb") && f.thumb;
      const dl = url.searchParams.has("download");
      if (!url.searchParams.has("thumb")) audit(user, dl ? "Downloaded document" : "Viewed document", f.employee_id, `${DOC_LABEL[f.doc_type]} · ${f.name}`);
      const emp = db.prepare("SELECT name FROM employees WHERE id = ?").get(f.employee_id);
      const fname = `${f.employee_id}_${safe(emp?.name || "")}_${DOC_LABEL[f.doc_type]}.${ext(f.mime)}`;
      return send(res, 200, decBuf(thumb || f.data), {
        "Content-Type": thumb ? "image/jpeg" : f.mime,
        "Cache-Control": "private, max-age=3600",
        "Content-Disposition": `${dl ? "attachment" : "inline"}; filename="${fname}"`,
        "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
      });
    }

    // Exports
    if ((m = path.match(/^\/export\/(SNT-\d+)\.zip$/))) {
      const e = getEmployee(m[1]); if (!e) throw new HttpError(404, "Employee not found");
      audit(user, "Exported employee file (ZIP)", e.id);
      return send(res, 200, zip(employeeZipEntries(e)), { "Content-Type": "application/zip", "Content-Disposition": `attachment; filename="${e.id}_${safe(e.name)}.zip"` });
    }
    if (path === "/export/all.zip") {
      const emps = db.prepare("SELECT id FROM employees ORDER BY id").all().map((r) => getEmployee(r.id));
      const register = csv(emps.map((e) => ({
        "Employee ID": e.id, Name: e.name, Status: e.status, Service: e.service, Designation: e.role, Site: e.site, Joined: e.joined, Mobile: e.phone,
        DOB: e.dob, "Father/Husband": e.fatherName, PAN: e.pan, "Aadhaar (masked)": maskA(e.aadhaar), UAN: e.uan, ESIC: e.esic, "Police verified": e.policeVerified ? "Yes" : "No",
        "PV valid till": e.pvExpiry, Bank: e.bankName, IFSC: e.ifsc, Gross: e.gross,
        "Docs uploaded": Object.keys(e.docs).length, "Docs verified": Object.values(e.docs).filter((d) => d.status === "verified").length,
      })));
      const entries = [{ name: "00_Employee-register.csv", data: Buffer.from(register, "utf8") }];
      for (const e of emps) entries.push(...employeeZipEntries(e, "Employees/"));
      audit(user, "Exported full backup (ZIP)", null, `${emps.length} employees`);
      const day = new Date().toISOString().slice(0, 10);
      return send(res, 200, zip(entries), { "Content-Type": "application/zip", "Content-Disposition": `attachment; filename="Sentinel-employees-${day}.zip"` });
    }
    if (path === "/audit") {
      const emp = url.searchParams.get("emp");
      const rows = emp ? db.prepare("SELECT * FROM audit WHERE employee_id = ? ORDER BY id DESC LIMIT 200").all(emp) : db.prepare("SELECT * FROM audit ORDER BY id DESC LIMIT 200").all();
      return send(res, 200, rows);
    }
    throw new HttpError(404, "Not found");
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500;
    if (status === 500) console.error("[admin-api]", err);
    return send(res, status, { error: status === 500 ? "Server error — please try again." : err.message });
  }
}
