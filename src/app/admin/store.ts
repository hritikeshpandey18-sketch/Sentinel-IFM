import { useCallback, useEffect, useState } from "react";

/**
 * Admin console data layer. All data lives in the SQLite database behind /api/admin
 * (server/admin-api.mjs): employees, document images, attendance, payroll status, users, audit log.
 */

export const SERVICES = ["Housekeeping", "Pantry", "Technical", "Data Entry", "Payroll", "Security", "Driver"] as const;
export const SITES = ["Malad HQ", "Andheri Corporate Park", "BKC Tower", "Thane Govt Office", "Pune IT Park", "Ahmedabad Plant", "Bhopal Campus"] as const;
export type Service = (typeof SERVICES)[number];
export type Status = "Active" | "On leave" | "Inactive";
export type Mark = "P" | "A" | "L" | "H"; // present, absent, leave, half-day

export interface Employee {
  id: string;            // SNT-0001
  // Basic
  name: string;
  gender: "M" | "F";
  dob: string;           // yyyy-mm-dd
  phone: string;
  altPhone: string;
  email: string;
  status: Status;
  // Personal
  fatherName: string;    // father / husband
  maritalStatus: "" | "Single" | "Married" | "Widowed" | "Divorced";
  bloodGroup: string;
  education: string;
  languages: string;
  currentAddress: string;
  permanentAddress: string;
  emergencyName: string;
  emergencyRelation: string;
  emergencyPhone: string;
  nomineeName: string;
  nomineeRelation: string;
  // Job
  service: Service;
  role: string;
  site: string;
  joined: string;        // yyyy-mm-dd
  prevEmployer: string;
  gross: number;         // monthly gross ₹
  basic: number;         // monthly basic ₹
  notes: string;
  // KYC & statutory
  aadhaar: string;       // 12 digits
  pan: string;           // ABCDE1234F
  voterId: string;
  dlNumber: string;
  dlExpiry: string;
  uan: string;           // PF UAN
  esic: string;          // ESIC IP no
  // Police verification
  policeVerified: boolean;
  pvCertNo: string;
  pvStation: string;
  pvDate: string;
  pvExpiry: string;
  // Bank
  bankName: string;
  accountNo: string;
  ifsc: string;
  accountHolder: string;
  // Set by the server after OTP checks
  emailVerifiedAt?: string;
  phoneVerifiedAt?: string;
  phoneVerifyMethod?: string;
  // Documents (files are stored encrypted in the database)
  docs: Partial<Record<DocType, DocRecord>>;
}

/* ───────── Documents ───────── */
export type DocType = "photo" | "aadhaar" | "pan" | "address" | "police" | "bank" | "appointment" | "pfForms" | "education" | "medical" | "dl" | "experience" | "other";
export interface DocFile { key: string; name: string; size: number; mime: string; at: string; by?: string; w?: number; h?: number }
export interface DocRecord {
  files: DocFile[];
  status: "uploaded" | "verified" | "rejected";
  subtype?: string;      // e.g. address proof type
  expiry?: string;       // yyyy-mm-dd
  verifiedBy?: string;
  verifiedAt?: string;
  note?: string;
}
export const DOCS: { type: DocType; label: string; hint: string; required: (e: Employee) => boolean; expiry?: boolean; subtypes?: string[] }[] = [
  { type: "photo", label: "Passport photo", hint: "Recent colour photo, plain background", required: () => true },
  { type: "aadhaar", label: "Aadhaar card", hint: "Front and back", required: () => true },
  { type: "pan", label: "PAN card", hint: "Clear scan of the card", required: () => true },
  { type: "address", label: "Address proof", hint: "Current address", required: () => true, subtypes: ["Electricity bill", "Rent agreement", "Voter ID", "Passport", "Ration card", "Bank statement", "Gas bill"] },
  { type: "police", label: "Police verification certificate", hint: "From local police station", required: () => true, expiry: true },
  { type: "bank", label: "Cancelled cheque / passbook", hint: "Shows name, account no. and IFSC", required: () => true },
  { type: "appointment", label: "Signed appointment letter", hint: "Employee-signed copy", required: () => true },
  { type: "pfForms", label: "PF Form 2 & Form 11", hint: "Nomination and declaration", required: () => true },
  { type: "dl", label: "Driving licence", hint: "Front and back", required: (e) => e.service === "Driver", expiry: true },
  { type: "medical", label: "Medical fitness certificate", hint: "Required for food handlers", required: (e) => e.service === "Pantry", expiry: true },
  { type: "education", label: "Education certificate", hint: "Highest qualification", required: () => false },
  { type: "experience", label: "Experience / relieving letter", hint: "From previous employer", required: () => false },
  { type: "other", label: "Other documents", hint: "Anything else to keep on file", required: () => false },
];

export type DocState = "missing" | "uploaded" | "verified" | "rejected" | "expired" | "expiring";
export function docState(e: Employee, t: DocType): DocState {
  const d = e.docs[t];
  if (!d || d.files.length === 0) return "missing";
  if (d.expiry) {
    const days = (new Date(d.expiry).getTime() - Date.now()) / 864e5;
    if (days < 0) return "expired";
    if (days < 30 && d.status !== "rejected") return "expiring";
  }
  return d.status;
}
export function docProgress(e: Employee) {
  const req = DOCS.filter((d) => d.required(e));
  const done = req.filter((d) => ["verified", "uploaded", "expiring"].includes(docState(e, d.type))).length;
  const verified = req.filter((d) => docState(e, d.type) === "verified").length;
  return { total: req.length, done, verified, missing: req.filter((d) => docState(e, d.type) === "missing").map((d) => d.label) };
}

/* ───────── Validation ───────── */
const VD = [[0,1,2,3,4,5,6,7,8,9],[1,2,3,4,0,6,7,8,9,5],[2,3,4,0,1,7,8,9,5,6],[3,4,0,1,2,8,9,5,6,7],[4,0,1,2,3,9,5,6,7,8],[5,9,8,7,6,0,4,3,2,1],[6,5,9,8,7,1,0,4,3,2],[7,6,5,9,8,2,1,0,4,3],[8,7,6,5,9,3,2,1,0,4],[9,8,7,6,5,4,3,2,1,0]];
const VP = [[0,1,2,3,4,5,6,7,8,9],[1,5,7,6,2,8,3,0,9,4],[5,8,0,3,7,9,6,1,4,2],[8,9,1,6,0,4,3,5,2,7],[9,4,5,3,1,2,6,8,7,0],[4,2,8,6,5,7,3,9,0,1],[2,7,9,3,8,0,6,4,1,5],[7,0,4,6,9,1,3,2,5,8]];
/** Aadhaar: 12 digits, cannot start with 0/1, Verhoeff checksum (catches typos). */
export function validAadhaar(v: string) {
  if (!/^[2-9]\d{11}$/.test(v)) return false;
  let c = 0;
  v.split("").reverse().forEach((d, i) => { c = VD[c][VP[i % 8][+d]]; });
  return c === 0;
}
export const validPAN = (v: string) => /^[A-Z]{3}[PCHFATBLJG][A-Z]\d{4}[A-Z]$/.test(v);
export const validIFSC = (v: string) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(v);
export const validPhone = (v: string) => /^(\+?91[\s-]?)?[6-9]\d{4}\s?\d{5}$/.test(v.trim());
export const mask = (v: string, keep = 4) => (v ? v.slice(0, -keep).replace(/[0-9A-Za-z]/g, "X") + v.slice(-keep) : "");
export const fmtAadhaar = (v: string) => v.replace(/(.{4})(?=.)/g, "$1 ");
export const age = (dob: string) => (dob ? Math.floor((Date.now() - new Date(dob).getTime()) / 31557600000) : 0);

export function blankEmployee(id: string): Employee {
  return {
    id, name: "", gender: "M", dob: "", phone: "", altPhone: "", email: "", status: "Active",
    fatherName: "", maritalStatus: "", bloodGroup: "", education: "", languages: "", currentAddress: "", permanentAddress: "",
    emergencyName: "", emergencyRelation: "", emergencyPhone: "", nomineeName: "", nomineeRelation: "",
    service: "Housekeeping", role: "", site: "Malad HQ", joined: new Date().toISOString().slice(0, 10), prevEmployer: "", gross: 16000, basic: 8000, notes: "",
    aadhaar: "", pan: "", voterId: "", dlNumber: "", dlExpiry: "", uan: "", esic: "",
    policeVerified: false, pvCertNo: "", pvStation: "", pvDate: "", pvExpiry: "",
    bankName: "", accountNo: "", ifsc: "", accountHolder: "", docs: {},
  };
}
/** Fill fields added after a record was first saved. */
export const normalize = (e: Partial<Employee> & { id: string }): Employee => ({ ...blankEmployee(e.id), ...e, docs: e.docs ?? {} });

export type Attendance = Record<string, Record<string, Mark>>; // date -> empId -> mark
export type PaidMonths = Record<string, string[]>;              // yyyy-mm -> empIds paid

/* ───────── API client (server/admin-api.mjs, SQLite) ───────── */
export class ApiError extends Error { constructor(public status: number, msg: string) { super(msg); } }
export async function api<T = unknown>(path: string, opts: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, ...init } = opts;
  let r: Response;
  try {
    r = await fetch(`/api/admin${path}`, {
      credentials: "same-origin", ...init,
      headers: json !== undefined ? { "Content-Type": "application/json", ...(init.headers ?? {}) } : init.headers,
      body: json !== undefined ? JSON.stringify(json) : init.body,
    });
  } catch { throw new ApiError(0, "Can't reach the admin server. Is it running?"); }
  const body = r.headers.get("content-type")?.includes("json") ? await r.json() : null;
  if (!r.ok) {
    if (r.status === 401 && path !== "/login" && path !== "/me") window.location.assign("/login");
    throw new ApiError(r.status, body?.error ?? `Request failed (${r.status})`);
  }
  return body as T;
}

export interface Session { email: string; name: string; role: string; mustChange: boolean; twoFactor?: boolean; emailReady?: boolean }
export interface OtpChallenge { otp: true; challenge: string; sentTo: string }
export interface Limits { imageMaxBytes: number; pdfMaxBytes: number; rawMaxBytes: number; imageMaxPx: number; filesPerDoc: number; employeeMaxBytes: number; types: string[] }
export interface Storage { files: number; fileBytes: number; employees: number; dbBytes: number; dbPath: string }
export const signIn = (email: string, password: string, remember: boolean) => api<Session | OtpChallenge>("/login", { method: "POST", json: { email, password, remember } });
export const verifyLogin = (challenge: string, code: string) => api<Session>("/login/verify", { method: "POST", json: { challenge, code } });
export const resendLogin = (challenge: string) => api<OtpChallenge>("/login/resend", { method: "POST", json: { challenge } });
export const revealField = (id: string, field: "aadhaar" | "accountNo") => api<{ value: string }>("/reveal", { method: "POST", json: { id, field } }).then((r) => r.value);
/** Masked values from the server look like XXXXXXXX1234 — keep them as-is when saving. */
export const isMasked = (v: string) => /^X+\d{0,4}$/.test(v);
export const getSession = () => api<Session>("/me").catch(() => null);
export const signOut = () => api("/logout", { method: "POST" }).catch(() => null);
export const DEMO_ADMIN = { email: "admin@sentinelifm.com", password: "Sentinel@2026" };

/* ───────── Helpers ───────── */
const local = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const todayISO = () => local(new Date());
export const monthISO = (d = new Date()) => local(d).slice(0, 7);
export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export const initials = (name: string) => name.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
export const nextId = (list: Employee[]) => "SNT-" + String(list.reduce((m, e) => Math.max(m, parseInt(e.id.slice(4)) || 0), 0) + 1).padStart(4, "0");

/** Monthly statutory estimate (Maharashtra). Verify against current rules before disbursal. */
export function payslip(e: Employee, daysPresent?: number, workingDays = 26) {
  const factor = daysPresent === undefined ? 1 : Math.min(1, daysPresent / workingDays);
  const gross = e.gross * factor;
  const basic = e.basic * factor;
  const pfWage = Math.min(basic, 15000);
  const pf = Math.round(pfWage * 0.12);
  const esic = e.gross <= 21000 ? Math.ceil(gross * 0.0075) : 0;
  const pt = gross > 10000 ? 200 : gross > 7500 ? 175 : 0;
  const net = gross - pf - esic - pt;
  const employerPf = Math.round(pfWage * 0.12);
  const employerEsic = e.gross <= 21000 ? Math.ceil(gross * 0.0325) : 0;
  return { gross, basic, pf, esic, pt, net, employerPf, employerEsic, ctc: gross + employerPf + employerEsic };
}

/* ───────── Seed data (fictional) ───────── */
const FIRST_M = ["Rahul", "Sanjay", "Imran", "Vikas", "Deepak", "Suresh", "Arjun", "Manoj", "Prakash", "Nitin", "Ganesh", "Ajay"];
const FIRST_F = ["Priya", "Sunita", "Asha", "Kavita", "Neha", "Rekha", "Pooja", "Meena", "Anjali", "Shabana"];
const LAST = ["Patil", "Sharma", "Shaikh", "Yadav", "Jadhav", "Gupta", "More", "Pawar", "Singh", "Kulkarni", "Desai", "Chauhan", "Naik", "Mishra"];
const ROLE: Record<Service, string[]> = {
  Housekeeping: ["Housekeeping Associate", "Housekeeping Supervisor"],
  Pantry: ["Pantry Boy", "Pantry Supervisor"],
  Technical: ["Electrician", "Plumber", "HVAC Technician"],
  "Data Entry": ["Data Entry Operator", "Office Assistant"],
  Payroll: ["Payroll Executive"],
  Security: ["Security Guard", "Security Supervisor"],
  Driver: ["Driver"],
};
const GROSS: Record<Service, [number, number]> = {
  Housekeeping: [14500, 19000], Pantry: [14000, 18500], Technical: [19000, 28000], "Data Entry": [16500, 23000],
  Payroll: [26000, 34000], Security: [16000, 22000], Driver: [19500, 25000],
};

function seed(): Employee[] {
  let r = 7;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)];
  const mix: Service[] = ["Housekeeping", "Housekeeping", "Housekeeping", "Housekeeping", "Housekeeping", "Housekeeping", "Housekeeping", "Pantry", "Pantry", "Pantry", "Pantry", "Technical", "Technical", "Technical", "Data Entry", "Data Entry", "Data Entry", "Payroll", "Security", "Security", "Security", "Security", "Driver", "Driver", "Driver", "Housekeeping", "Pantry", "Security"];
  const today = new Date();
  return mix.map((service, i) => {
    const gender: "M" | "F" = service === "Housekeeping" || service === "Data Entry" ? (rnd() < 0.55 ? "F" : "M") : rnd() < 0.15 ? "F" : "M";
    const name = `${pick(gender === "F" ? FIRST_F : FIRST_M)} ${pick(LAST)}`;
    const [lo, hi] = GROSS[service];
    const gross = Math.round((lo + rnd() * (hi - lo)) / 100) * 100;
    const daysAgo = Math.floor(20 + rnd() * 2200);
    const joined = new Date(today.getTime() - daysAgo * 864e5).toISOString().slice(0, 10);
    const status: Status = i === 5 || i === 17 ? "On leave" : i === 22 ? "Inactive" : "Active";
    return normalize({
      id: "SNT-" + String(i + 1).padStart(4, "0"),
      name, gender,
      phone: "+91 9" + String(Math.floor(100000000 + rnd() * 899999999)),
      email: name.toLowerCase().replace(" ", ".") + "@example.com",
      service, role: pick(ROLE[service]), site: pick(SITES), joined, status,
      gross, basic: Math.round(gross * 0.5),
      uan: "",
      esic: "",
      policeVerified: false,
      notes: "",
      dob: new Date(today.getFullYear() - 22 - Math.floor(rnd() * 28), Math.floor(rnd() * 12), 1 + Math.floor(rnd() * 27)).toISOString().slice(0, 10),
      fatherName: `${pick(FIRST_M)} ${name.split(" ")[1]}`,
      maritalStatus: rnd() < 0.6 ? "Married" : "Single",
      bloodGroup: pick(["A+", "B+", "O+", "AB+", "O-", "B-"]),
      education: pick(["10th pass", "12th pass", "ITI", "Graduate", "Diploma"]),
      languages: pick(["Hindi, Marathi", "Hindi, English", "Marathi, Hindi, English", "Gujarati, Hindi"]),
      currentAddress: `Room ${Math.floor(1 + rnd() * 40)}, ${pick(["Sai Nagar", "Shivaji Chawl", "Ambedkar Nagar", "Gandhi Nagar", "Ram Nagar"])}, ${pick(["Malad (E)", "Goregaon (W)", "Kandivali (E)", "Thane (W)", "Andheri (E)"])}, Mumbai`,
      permanentAddress: `At post ${pick(["Khed", "Chiplun", "Satara", "Jaunpur", "Azamgarh", "Latur"])}, ${pick(["Maharashtra", "Uttar Pradesh"])}`,
      emergencyName: `${pick(FIRST_M)} ${name.split(" ")[1]}`, emergencyRelation: pick(["Brother", "Father", "Spouse", "Uncle"]),
      emergencyPhone: "+91 9" + String(Math.floor(100000000 + rnd() * 899999999)),
      nomineeName: `${pick(gender === "M" ? FIRST_F : FIRST_M)} ${name.split(" ")[1]}`, nomineeRelation: gender === "M" ? "Wife" : "Husband",
      bankName: pick(["State Bank of India", "Bank of Baroda", "HDFC Bank", "Union Bank of India", "ICICI Bank"]),
      accountHolder: name,
    });
  });
}

function seedAttendance(emps: Employee[]): Attendance {
  const out: Attendance = {};
  let r = 11;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  for (let d = 13; d >= 1; d--) {
    const date = new Date(Date.now() - d * 864e5);
    if (date.getDay() === 0) continue; // Sundays off
    const key = local(date);
    out[key] = {};
    for (const e of emps) {
      if (e.status === "Inactive") continue;
      const x = rnd();
      out[key][e.id] = e.status === "On leave" ? "L" : x < 0.88 ? "P" : x < 0.93 ? "H" : x < 0.97 ? "A" : "L";
    }
  }
  return out;
}

/* ───────── Server-backed state hook ───────── */
type State = { employees: Employee[]; attendance: Attendance; paid: PaidMonths; limits: Limits; storage: Storage };

export function useAdminData(onError: (m: string) => void = () => {}) {
  const [state, setState] = useState<State | null>(null);
  const [loadError, setLoadError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const st = await api<State>("/state");
      setState({ ...st, employees: st.employees.map(normalize) });
      setLoadError("");
    } catch (e) { setLoadError((e as Error).message); }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  const patch = (fn: (s: State) => State) => setState((s) => (s ? fn(s) : s));
  const putEmp = (e: Employee) => patch((s) => ({ ...s, employees: s.employees.some((x) => x.id === e.id) ? s.employees.map((x) => (x.id === e.id ? normalize(e) : x)) : [normalize(e), ...s.employees] }));
  /** Optimistic update, then server; on failure show the error and reload the truth. */
  const run = async (optimistic: () => void, call: () => Promise<unknown>) => {
    optimistic();
    try { await call(); } catch (e) { onError((e as Error).message); refresh(); }
  };

  const upsert = async (e: Employee) => { const saved = await api<Employee>(`/employees/${e.id}`, { method: "PUT", json: e }); putEmp(saved); return saved; };
  const remove = (ids: string[]) => run(() => patch((s) => ({ ...s, employees: s.employees.filter((x) => !ids.includes(x.id)) })), () => Promise.all(ids.map((id) => api(`/employees/${id}`, { method: "DELETE" }))));
  const setStatus = (ids: string[], status: Status) => run(() => patch((s) => ({ ...s, employees: s.employees.map((x) => (ids.includes(x.id) ? { ...x, status } : x)) })), () => api("/employees/status", { method: "POST", json: { ids, status } }));
  const setMarks = (date: string, ids: string[], m: Mark | null) => run(() => patch((s) => {
    const day = { ...(s.attendance[date] ?? {}) };
    ids.forEach((id) => { if (m) day[id] = m; else delete day[id]; });
    return { ...s, attendance: { ...s.attendance, [date]: day } };
  }), () => api("/attendance", { method: "PUT", json: { date, ids, mark: m } }));
  const mark = (date: string, id: string, m: Mark | null) => setMarks(date, [id], m);
  const markMany = (date: string, ids: string[], m: Mark) => setMarks(date, ids, m);
  const togglePaid = (month: string, ids: string[], on: boolean) => run(() => patch((s) => {
    const cur = new Set(s.paid[month] ?? []);
    ids.forEach((id) => (on ? cur.add(id) : cur.delete(id)));
    return { ...s, paid: { ...s.paid, [month]: [...cur] } };
  }), () => api("/paid", { method: "PUT", json: { month, ids, on } }));

  /* Documents */
  const uploadDoc = async (id: string, type: DocType, prepared: { file: Blob; name: string; thumb?: Blob; w?: number; h?: number }) => {
    const fd = new FormData();
    fd.append("file", prepared.file, prepared.name);
    if (prepared.thumb) fd.append("thumb", prepared.thumb, "thumb.jpg");
    if (prepared.w) fd.append("width", String(prepared.w));
    if (prepared.h) fd.append("height", String(prepared.h));
    putEmp(await api<Employee>(`/docs/${id}/${type}`, { method: "POST", body: fd }));
  };
  const updateDoc = async (id: string, type: DocType, body: { status?: "verified" | "rejected"; note?: string; subtype?: string; expiry?: string }) =>
    putEmp(await api<Employee>(`/docs/${id}/${type}`, { method: "PATCH", json: body }));
  const deleteFile = async (key: string) => putEmp(await api<Employee>(`/files/${key}`, { method: "DELETE" }));
  const verifyStart = (id: string, kind: "email" | "phone") => api<{ challenge: string; sentTo: string; whatsapp?: string }>(`/employees/${id}/verify/${kind}/start`, { method: "POST", json: {} });
  const verifyConfirm = async (id: string, kind: "email" | "phone", challenge: string, code: string) => putEmp(await api<Employee>(`/employees/${id}/verify/${kind}/confirm`, { method: "POST", json: { challenge, code } }));

  const loadSample = async (replace: boolean) => {
    const e = seed();
    await api("/import", { method: "POST", json: { employees: e, attendance: seedAttendance(e), replace } });
    await refresh();
  };

  return {
    ready: !!state, loadError, refresh,
    employees: state?.employees ?? [], attendance: state?.attendance ?? {}, paid: state?.paid ?? {},
    limits: state?.limits, storage: state?.storage,
    upsert, remove, setStatus, mark, markMany, togglePaid, uploadDoc, updateDoc, deleteFile, loadSample, verifyStart, verifyConfirm,
  };
}
export type AdminData = ReturnType<typeof useAdminData>;

export const fileUrl = (key: string, mode: "view" | "thumb" | "download" = "view") => `/api/admin/files/${key}${mode === "view" ? "" : `?${mode}=1`}`;
export const mb = (n: number) => `${(n / 1048576).toFixed(n < 10 * 1048576 ? 1 : 0)} MB`;

/** Days present in a month (half-day = 0.5). */
export function daysPresent(att: Attendance, id: string, month: string) {
  let n = 0;
  for (const [d, day] of Object.entries(att)) if (d.startsWith(month)) n += day[id] === "P" ? 1 : day[id] === "H" ? 0.5 : 0;
  return n;
}

export function toCSV(rows: Record<string, string | number | boolean>[]) {
  if (!rows.length) return "";
  const cols = Object.keys(rows[0]);
  const cell = (v: unknown) => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n");
}
export function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
