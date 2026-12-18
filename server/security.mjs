// Security helpers for the admin API: .env loading, encryption at rest (AES-256-GCM),
// one-time codes (OTP) and a minimal SMTP client for Gmail (smtp.gmail.com:465 + app password).
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import net from "node:net";
import tls from "node:tls";

/* ───────── .env (only fills variables that aren't already set) ───────── */
export function loadEnv(file = resolve(".env")) {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

/* ───────── Encryption key ─────────
 * ADMIN_DATA_KEY (base64, 32 bytes) or a key file created next to the database on first run.
 * Without this key the encrypted documents and Aadhaar/account numbers cannot be read — back it up separately. */
let KEY;
export function initKey(dbPath) {
  if (process.env.ADMIN_DATA_KEY) { KEY = Buffer.from(process.env.ADMIN_DATA_KEY, "base64"); }
  else {
    const f = join(dirname(dbPath), ".secret-key");
    if (!existsSync(f)) { writeFileSync(f, randomBytes(32).toString("base64")); try { chmodSync(f, 0o600); } catch { /* windows */ } }
    KEY = Buffer.from(readFileSync(f, "utf8").trim(), "base64");
  }
  if (KEY.length !== 32) throw new Error("ADMIN_DATA_KEY must be 32 bytes (base64)");
  return join(dirname(dbPath), ".secret-key");
}
const MAGIC = Buffer.from("SNT1");
export const isEnc = (b) => Buffer.isBuffer(b) && b.length > 32 && b.subarray(0, 4).equals(MAGIC);
export function encBuf(plain) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", KEY, iv);
  const body = Buffer.concat([c.update(plain), c.final()]);
  return Buffer.concat([MAGIC, iv, c.getAuthTag(), body]);
}
export function decBuf(b) {
  if (!b) return b;
  b = Buffer.from(b);
  if (!isEnc(b)) return b; // legacy plain data
  const d = createDecipheriv("aes-256-gcm", KEY, b.subarray(4, 16));
  d.setAuthTag(b.subarray(16, 32));
  return Buffer.concat([d.update(b.subarray(32)), d.final()]);
}
export const encStr = (s) => (s ? "enc1:" + encBuf(Buffer.from(String(s), "utf8")).toString("base64") : "");
export const decStr = (s) => (typeof s === "string" && s.startsWith("enc1:") ? decBuf(Buffer.from(s.slice(5), "base64")).toString("utf8") : s || "");
/** Keyed fingerprint for duplicate checks without decrypting. */
export const fingerprint = (s) => (s ? createHmac("sha256", KEY).update(String(s).toUpperCase().replace(/\s/g, "")).digest("hex") : "");

/* ───────── OTP ───────── */
export const newCode = () => String(randomInt(0, 1000000)).padStart(6, "0");
export const hashCode = (id, code) => createHmac("sha256", KEY).update(`${id}:${code}`).digest("hex");
export const sameHash = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
export const maskEmail = (e) => { const [u, d] = String(e).split("@"); return d ? `${u.slice(0, 2)}${"•".repeat(Math.max(1, u.length - 2))}@${d}` : e; };
export const sha256 = (b) => createHash("sha256").update(b).digest("hex");

/* ───────── SMTP (implicit TLS on 465, or plain when secure=false — used by tests) ───────── */
export async function sendMail(cfg, { to, subject, text, html }) {
  const { host, port = 465, user, pass, from = user, secure = true } = cfg;
  if (!host || !user || !pass) throw new Error("Email is not set up. Add your Gmail address and app password in Settings.");
  const sock = secure ? tls.connect({ host, port, servername: host }) : net.connect({ host, port });
  sock.setEncoding("utf8");
  sock.setTimeout(20000, () => sock.destroy(new Error("Email server timed out")));
  let buf = ""; const waiters = [];
  // A complete reply ends with a line "NNN text" (no dash after the code).
  const settle = () => {
    const m = buf.match(/(?:^|\r\n)(\d{3}) [^\r\n]*\r\n$/);
    if (m && waiters.length) { const r = buf; buf = ""; waiters.shift().res({ code: +m[1], text: r }); }
  };
  sock.on("data", (d) => { buf += d; settle(); });
  const fail = (e) => { while (waiters.length) waiters.shift().rej(e); };
  sock.on("error", fail);
  sock.on("close", () => fail(new Error("Email server closed the connection")));
  const reply = () => new Promise((res, rej) => { waiters.push({ res, rej }); settle(); });
  const cmd = async (line, ok) => {
    if (line !== null) sock.write(line + "\r\n");
    const r = await reply();
    if (!ok.includes(r.code)) throw new Error(r.code === 535 ? "Gmail rejected the login. Use an App Password (not your normal password)." : `Email server: ${r.text.trim().split("\r\n").pop()}`);
    return r;
  };
  try {
    await new Promise((res, rej) => { sock.once(secure ? "secureConnect" : "connect", res); sock.once("error", rej); });
    await cmd(null, [220]);
    await cmd("EHLO sentinelifm.local", [250]);
    await cmd("AUTH LOGIN", [334]);
    await cmd(Buffer.from(user).toString("base64"), [334]);
    await cmd(Buffer.from(pass).toString("base64"), [235]);
    await cmd(`MAIL FROM:<${user}>`, [250]);
    await cmd(`RCPT TO:<${to}>`, [250, 251]);
    await cmd("DATA", [354]);
    const b = "snt" + randomBytes(8).toString("hex");
    const enc = (s) => `=?UTF-8?B?${Buffer.from(s).toString("base64")}?=`;
    const msg = [
      `From: ${enc("Sentinel IFM")} <${from}>`, `To: <${to}>`, `Subject: ${enc(subject)}`, `Date: ${new Date().toUTCString()}`,
      `Message-ID: <${randomBytes(12).toString("hex")}@sentinelifm>`, "MIME-Version: 1.0", `Content-Type: multipart/alternative; boundary="${b}"`, "",
      `--${b}`, "Content-Type: text/plain; charset=utf-8", "Content-Transfer-Encoding: base64", "", Buffer.from(text).toString("base64").replace(/.{76}/g, "$&\r\n"),
      `--${b}`, "Content-Type: text/html; charset=utf-8", "Content-Transfer-Encoding: base64", "", Buffer.from(html || text).toString("base64").replace(/.{76}/g, "$&\r\n"),
      `--${b}--`,
    ].join("\r\n").replace(/^\./gm, "..");
    await cmd(msg + "\r\n.", [250]);
    sock.write("QUIT\r\n");
  } finally { setTimeout(() => sock.destroy(), 200); }
}

export function otpEmail(code, purpose) {
  const text = `Your Sentinel IFM ${purpose} code is ${code}\n\nIt expires in 10 minutes. If you didn't request it, ignore this email.\n\n— Sentinel IFM (formerly SNSS Global Services)`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #e5ebf8;border-radius:12px">
<div style="font-size:22px;font-weight:900;color:#1A31A3;letter-spacing:-.5px">SENTINEL</div>
<div style="height:2px;background:#D7263D;margin:6px 0 18px"></div>
<p style="color:#0C1A3D;font-size:15px">Your ${purpose} code is</p>
<p style="font-size:34px;font-weight:700;letter-spacing:8px;color:#0C1A3D;margin:8px 0 16px">${code}</p>
<p style="color:#4A5776;font-size:13px">It expires in 10 minutes. If you didn't request it, you can ignore this email.</p>
<p style="color:#4A5776;font-size:12px;margin-top:24px">Sentinel IFM · formerly SNSS Global Services Pvt. Ltd.</p></div>`;
  return { text, html };
}
