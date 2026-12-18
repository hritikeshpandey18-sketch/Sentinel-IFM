import { useEffect, useRef, useState, type ReactNode } from "react";
import { DOCS, age, api, daysPresent, docProgress, docState, fileUrl, fmtAadhaar, inr, mask, monthISO, payslip, type AdminData, type DocState, type DocType, type Employee } from "./store";
import { ACCEPT, fmtSize, prepare } from "./files";
import { Avatar, Card, I, Ico, Modal, StatusBadge, btn, inputCls } from "./ui";
import { Reveal } from "./Review";
import { OtpStep } from "../pages/Login";

const TABS = ["Overview", "Documents", "Personal", "KYC & statutory", "Bank", "Employment", "Activity"] as const;
type Tab = (typeof TABS)[number];

export const fmtDate = (d: string) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");
const fmtDateTime = (d: string) => new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

export function usePhoto(e: Employee) {
  const k = e.docs.photo?.files[e.docs.photo.files.length - 1]?.key;
  return k ? fileUrl(k, "thumb") : undefined;
}

export function EmployeeFile({ emp, data, onBack, onEdit, toast, startTab = "Overview" }: {
  emp: Employee; data: AdminData; admin?: string; onBack: () => void; onEdit: (section?: string) => void; toast: (m: string) => void; startTab?: Tab;
}) {
  const [tab, setTab] = useState<Tab>(startTab);
  const prog = docProgress(emp);
  const pct = prog.total ? Math.round((prog.done / prog.total) * 100) : 0;
  const photoKey = emp.docs.photo?.files.at(-1)?.key;

  return (
    <div className="page-in">
      <button type="button" onClick={onBack} className="no-print mb-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-steel hover:text-ink"><Ico d={I.chevL} className="h-4 w-4" />All employees</button>

      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-ink to-navy-800 p-6 text-white shadow-[0_24px_50px_-24px_rgba(12,26,61,0.7)] sm:p-8">
        <div aria-hidden="true" className="grid-texture absolute inset-0 opacity-60" />
        <div className="relative flex flex-wrap items-center gap-6">
          {photoKey
            ? <img src={fileUrl(photoKey)} alt={`${emp.name} photo`} className="h-28 w-24 rounded-2xl object-cover ring-4 ring-white/15" />
            : <span className="rounded-2xl ring-4 ring-white/15"><Avatar name={emp.name || "?"} size={96} /></span>}
          <div className="min-w-[220px] flex-1">
            <div className="flex flex-wrap items-center gap-3"><h1 className="display text-[clamp(1.6rem,3vw,2.2rem)]">{emp.name}</h1><StatusBadge s={emp.status} /></div>
            <p className="mt-1 text-[15px] text-white/70">{emp.role} · {emp.service} · {emp.site}</p>
            <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13.5px] text-white/60">
              <span className="font-mono text-hivis">{emp.id}</span>
              {emp.phone && <a href={`tel:${emp.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1 hover:text-white">{emp.phone}{emp.phoneVerifiedAt && <span title="Verified by OTP" className="flex h-4 w-4 items-center justify-center rounded-full bg-go text-white"><Ico d={I.check} className="h-3 w-3" /></span>}</a>}
              {emp.dob && <span>{age(emp.dob)} yrs</span>}
              <span>Joined {fmtDate(emp.joined)}</span>
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Ring pct={pct} />
            <div className="text-[13px]"><p className="font-semibold">Documents</p><p className="text-white/60">{prog.done}/{prog.total} required · {prog.verified} verified</p></div>
          </div>
        </div>
        <div className="no-print relative mt-6 flex flex-wrap gap-2">
          <button type="button" onClick={() => onEdit()} className={btn.gold}><Ico d={I.edit} className="h-4 w-4" />Edit details</button>
          <button type="button" onClick={() => setTab("Documents")} className={darkBtn}><Ico d="M12 16V4M7 9l5-5 5 5M5 20h14" className="h-4 w-4" />Upload documents</button>
          <a href={`/api/admin/export/${emp.id}.zip`} className={darkBtn}><Ico d={I.dl} className="h-4 w-4" />Download file (ZIP)</a>
          <button type="button" onClick={() => window.print()} className={darkBtn}><Ico d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z" className="h-4 w-4" />Print bio-data</button>
        </div>
      </div>

      <div role="tablist" aria-label="Employee file" className="no-print sticky top-16 z-20 -mx-4 mt-6 flex gap-1 overflow-x-auto border-b border-ink/10 bg-[#F2F4FA]/95 px-4 backdrop-blur sm:mx-0 sm:px-0">
        {TABS.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`relative whitespace-nowrap px-4 py-3 text-[14.5px] font-semibold transition-colors ${tab === t ? "text-ink" : "text-steel hover:text-ink"}`}>
            {t}{t === "Documents" && prog.missing.length > 0 && <span className="ml-1.5 rounded-full bg-signal px-1.5 text-[11px] text-white">{prog.missing.length}</span>}
            {tab === t && <span className="absolute inset-x-3 -bottom-px h-[3px] rounded-t bg-brand" />}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "Overview" && <Overview e={emp} data={data} go={setTab} toast={toast} />}
        {tab === "Documents" && <Documents e={emp} data={data} toast={toast} />}
        {tab === "Personal" && <Section title="Personal details" onEdit={() => onEdit("Personal")} rows={[
          ["Full name", emp.name], ["Gender", emp.gender === "M" ? "Male" : "Female"], ["Date of birth", emp.dob ? `${fmtDate(emp.dob)} (${age(emp.dob)} yrs)` : ""],
          ["Father / husband name", emp.fatherName], ["Marital status", emp.maritalStatus], ["Blood group", emp.bloodGroup], ["Education", emp.education], ["Languages", emp.languages],
          ["Mobile", emp.phone], ["Alternate mobile", emp.altPhone], ["Email", emp.email],
          ["Current address", emp.currentAddress], ["Permanent address", emp.permanentAddress],
          ["Emergency contact", emp.emergencyName ? `${emp.emergencyName} (${emp.emergencyRelation}) · ${emp.emergencyPhone}` : ""],
          ["Nominee", emp.nomineeName ? `${emp.nomineeName} (${emp.nomineeRelation})` : ""],
        ]} />}
        {tab === "KYC & statutory" && <Section title="KYC & statutory" onEdit={() => onEdit("KYC")} rows={[
          ["Aadhaar number", emp.aadhaar ? <Reveal id={emp.id} field="aadhaar" masked={fmtAadhaar(emp.aadhaar)} /> : ""],
          ["PAN", emp.pan], ["Voter ID", emp.voterId],
          ["Driving licence", emp.dlNumber ? `${emp.dlNumber}${emp.dlExpiry ? ` · valid till ${fmtDate(emp.dlExpiry)}` : ""}` : ""],
          ["PF UAN", emp.uan], ["ESIC IP number", emp.gross > 21000 ? "Not applicable (gross above ₹21,000)" : emp.esic],
          ["Police verification", emp.policeVerified ? "Verified" : "Pending"], ["PV certificate no.", emp.pvCertNo], ["Police station", emp.pvStation],
          ["PV issued", emp.pvDate ? fmtDate(emp.pvDate) : ""], ["PV valid till", emp.pvExpiry ? fmtDate(emp.pvExpiry) : ""],
        ]} />}
        {tab === "Bank" && <Section title="Bank details" onEdit={() => onEdit("Bank")} rows={[
          ["Account holder", emp.accountHolder], ["Bank", emp.bankName],
          ["Account number", emp.accountNo ? <Reveal id={emp.id} field="accountNo" masked={emp.accountNo} /> : ""], ["IFSC", emp.ifsc],
        ]} />}
        {tab === "Employment" && <Section title="Employment" onEdit={() => onEdit("Job")} rows={[
          ["Employee ID", emp.id], ["Status", emp.status], ["Service", emp.service], ["Designation", emp.role], ["Client site", emp.site],
          ["Date of joining", fmtDate(emp.joined)], ["Previous employer", emp.prevEmployer], ["Monthly gross", inr(emp.gross)], ["Monthly basic", inr(emp.basic)],
          ["Est. net pay", inr(payslip(emp).net)], ["Notes", emp.notes],
        ]} />}
        {tab === "Activity" && <Activity id={emp.id} />}
      </div>

      <PrintSheet e={emp} photo={photoKey ? fileUrl(photoKey) : undefined} />
    </div>
  );
}
const darkBtn = "inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/25 bg-white/[0.07] px-4 text-[14px] font-semibold hover:bg-white/[0.12]";

/* ───────── Overview ───────── */
function Overview({ e, data, go, toast }: { e: Employee; data: AdminData; go: (t: Tab) => void; toast: (m: string) => void }) {
  const p = payslip(e);
  const prog = docProgress(e);
  const checks: [string, boolean, Tab][] = [
    ["Aadhaar number", !!e.aadhaar, "KYC & statutory"], ["PAN", !!e.pan, "KYC & statutory"], ["PF UAN", !!e.uan, "KYC & statutory"],
    ["ESIC number", e.gross > 21000 || !!e.esic, "KYC & statutory"], ["Police verification", e.policeVerified, "Documents"],
    ["Bank account + IFSC", !!e.accountNo && !!e.ifsc, "Bank"], ["Emergency contact", !!e.emergencyPhone, "Personal"], ["Nominee", !!e.nomineeName, "Personal"],
    ["Mobile verified (OTP)", !!e.phoneVerifiedAt, "Overview"], ["Email verified (OTP)", !e.email || !!e.emailVerifiedAt, "Overview"],
  ];
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="p-6 lg:col-span-2">
        <h2 className="font-semibold text-ink">Record checklist</h2>
        <p className="text-[13px] text-steel">Everything needed for compliance and payroll</p>
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {checks.map(([label, ok, t]) => (
            <li key={label}>
              <button type="button" onClick={() => go(t)} className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-[14px] transition hover:-translate-y-0.5 ${ok ? "bg-go/[0.07]" : "bg-signal/[0.06]"}`}>
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${ok ? "bg-go text-white" : "bg-signal/15 text-signal"}`}><Ico d={ok ? I.check : I.alert} className="h-3.5 w-3.5" /></span>
                <span className="flex-1 font-medium text-ink">{label}</span>
                <span className={`text-[12.5px] font-semibold ${ok ? "text-go" : "text-signal"}`}>{ok ? "Done" : "Missing"}</span>
              </button>
            </li>
          ))}
        </ul>
        {prog.missing.length > 0 && (
          <button type="button" onClick={() => go("Documents")} className="mt-5 flex w-full items-center gap-3 rounded-xl border border-dashed border-signal/40 bg-signal/[0.04] px-4 py-3 text-left text-[14px]">
            <Ico d={I.alert} className="h-5 w-5 text-signal" />
            <span className="flex-1"><b className="text-ink">{prog.missing.length} required document{prog.missing.length > 1 ? "s" : ""} missing:</b> <span className="text-steel">{prog.missing.join(", ")}</span></span>
            <span className="font-semibold text-brand">Upload</span>
          </button>
        )}
      </Card>
      <div className="grid gap-6">
        <ContactVerify e={e} data={data} toast={toast} />
        <Card className="p-6">
          <h2 className="font-semibold text-ink">This month</h2>
          <dl className="mt-4 space-y-2.5 text-[14px]">
            {[["Days present", String(daysPresent(data.attendance, e.id, monthISO()))], ["Gross", inr(p.gross)], ["PF + ESIC + PT", `−${inr(p.pf + p.esic + p.pt)}`], ["Net pay", inr(p.net)]].map(([k, v]) => (
              <div key={k} className="flex justify-between"><dt className="text-steel">{k}</dt><dd className="font-semibold tabular-nums text-ink">{v}</dd></div>
            ))}
          </dl>
        </Card>
        <Card className="p-6">
          <h2 className="font-semibold text-ink">Emergency contact</h2>
          {e.emergencyName ? (
            <div className="mt-3 flex items-center gap-3">
              <Avatar name={e.emergencyName} size={40} />
              <div className="flex-1 text-[14px]"><p className="font-semibold text-ink">{e.emergencyName}</p><p className="text-steel">{e.emergencyRelation}</p></div>
              {e.emergencyPhone && <a href={`tel:${e.emergencyPhone.replace(/\s/g, "")}`} className={`${btn.ghost} !min-h-[38px] !px-3`} aria-label="Call emergency contact"><Ico d={I.phone} className="h-4 w-4" /></a>}
            </div>
          ) : <p className="mt-3 text-[14px] text-signal">Not added</p>}
        </Card>
      </div>
    </div>
  );
}

/* ───────── Documents ───────── */
const STATE: Record<DocState, { label: string; cls: string }> = {
  missing: { label: "Missing", cls: "bg-ink/[0.06] text-steel" },
  uploaded: { label: "To verify", cls: "bg-brand/10 text-brand" },
  verified: { label: "Verified", cls: "bg-go/10 text-go" },
  rejected: { label: "Rejected", cls: "bg-signal/10 text-signal" },
  expired: { label: "Expired", cls: "bg-signal/10 text-signal" },
  expiring: { label: "Expiring soon", cls: "bg-hivis/25 text-[#8A5A00]" },
};

function Documents({ e, data, toast }: { e: Employee; data: AdminData; toast: (m: string) => void }) {
  const [filter, setFilter] = useState<"all" | "required" | "missing" | "verify">("all");
  const [viewer, setViewer] = useState<{ type: DocType; idx: number } | null>(null);
  const L = data.limits;
  const list = DOCS.filter((d) => {
    const s = docState(e, d.type);
    return filter === "all" || (filter === "required" ? d.required(e) : filter === "missing" ? d.required(e) && s === "missing" : s === "uploaded");
  });
  const prog = docProgress(e);
  const used = Object.values(e.docs).reduce((a, d) => a + (d?.files.reduce((x, f) => x + f.size, 0) ?? 0), 0);
  const toVerify = DOCS.filter((d) => docState(e, d.type) === "uploaded").length;

  return (
    <div>
      {L && (
        <Card className="mb-5 grid gap-4 p-5 md:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="flex items-baseline justify-between text-[13.5px]"><span className="font-semibold text-ink">Storage used for this employee</span><span className="tabular-nums text-steel">{fmtSize(used)} of {fmtSize(L.employeeMaxBytes)}</span></div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-mist"><div className={`h-full rounded-full transition-[width] duration-700 ${used / L.employeeMaxBytes > 0.85 ? "bg-signal" : "bg-brand"}`} style={{ width: `${Math.min(100, (used / L.employeeMaxBytes) * 100)}%` }} /></div>
            <p className="mt-2 text-[12.5px] text-steel">Saved in the Sentinel database · {Object.values(e.docs).reduce((a, d) => a + (d?.files.length ?? 0), 0)} files</p>
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12.5px] text-steel">
            <li><b className="text-ink">Images:</b> JPG · PNG · WEBP, max {fmtSize(L.imageMaxBytes)}</li>
            <li><b className="text-ink">PDF:</b> max {fmtSize(L.pdfMaxBytes)}</li>
            <li><b className="text-ink">Auto-resize:</b> to {L.imageMaxPx}px</li>
            <li><b className="text-ink">Per document:</b> up to {L.filesPerDoc} files</li>
          </ul>
        </Card>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-xl bg-white p-1 ring-1 ring-ink/10">
          {([["all", "All"], ["required", "Required"], ["missing", `Missing (${prog.missing.length})`], ["verify", `To verify (${toVerify})`]] as const).map(([k, l]) => (
            <button key={k} type="button" onClick={() => setFilter(k)} className={`rounded-lg px-3.5 py-1.5 text-[13.5px] font-semibold transition ${filter === k ? "bg-ink text-white" : "text-steel hover:text-ink"}`}>{l}</button>
          ))}
        </div>
        <a href={`/api/admin/export/${e.id}.zip`} className={`${btn.ghost} !min-h-[38px]`}><Ico d={I.dl} className="h-4 w-4" />Download all (ZIP)</a>
      </div>
      <ul className="mt-5 grid items-start gap-4 md:grid-cols-2">
        {list.map((d) => <DocCard key={d.type} e={e} def={d} data={data} toast={toast} onView={(idx) => setViewer({ type: d.type, idx })} />)}
        {list.length === 0 && <li className="rounded-2xl bg-go/[0.07] p-8 text-center font-semibold text-go md:col-span-2">Nothing here — all done.</li>}
      </ul>
      {viewer && <Viewer e={e} type={viewer.type} start={viewer.idx} onClose={() => setViewer(null)} />}
    </div>
  );
}

function DocCard({ e, def, data, toast, onView }: { e: Employee; def: (typeof DOCS)[number]; data: AdminData; toast: (m: string) => void; onView: (i: number) => void }) {
  const rec = e.docs[def.type];
  const state = docState(e, def.type);
  const req = def.required(e);
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [removing, setRemoving] = useState<string | null>(null);
  const L = data.limits;

  const upload = async (files: FileList | File[]) => {
    if (!L) return;
    const arr = [...files].slice(0, def.type === "photo" ? 1 : L.filesPerDoc);
    let ok = 0;
    for (const [i, f] of arr.entries()) {
      setBusy(arr.length > 1 ? `Uploading ${i + 1}/${arr.length}…` : "Uploading…");
      try {
        const p = await prepare(f, L);
        await data.uploadDoc(e.id, def.type, p);
        ok++;
        if (p.after < p.before * 0.8) toast(`${f.name}: compressed ${fmtSize(p.before)} → ${fmtSize(p.after)}`);
      } catch (err) { toast((err as Error).message); }
    }
    setBusy("");
    if (ok) toast(`${def.label}: ${ok} file${ok > 1 ? "s" : ""} saved`);
  };
  const act = async (fn: () => Promise<unknown>, msg: string) => { try { await fn(); toast(msg); } catch (err) { toast((err as Error).message); } };

  return (
    <li>
      <Card className={`p-5 transition ${drag ? "ring-2 ring-brand" : ""}`}>
        <div className="flex items-start gap-3">
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${state === "verified" ? "bg-go/10 text-go" : state === "missing" ? "bg-mist text-steel" : "bg-brand/10 text-brand"}`}>
            <Ico d={state === "verified" ? I.check : "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6"} className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-ink">{def.label} {req && <span className="ml-1 text-[11px] font-bold uppercase tracking-[0.06em] text-signal">Required</span>}</p>
            <p className="text-[13px] text-steel">{def.hint}</p>
          </div>
          <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${STATE[state].cls}`}>{STATE[state].label}</span>
        </div>

        {rec && rec.files.length > 0 && (
          <ul className="mt-4 space-y-2">
            {rec.files.map((f, i) => (
              <li key={f.key} className="flex items-center gap-3 rounded-xl bg-concrete p-2 pr-3 ring-1 ring-ink/[0.05]">
                <button type="button" onClick={() => onView(i)} className="h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-white ring-1 ring-ink/10 transition hover:ring-brand" aria-label={`View ${f.name}`}>
                  {f.mime.startsWith("image/") ? <img src={fileUrl(f.key, "thumb")} alt="" loading="lazy" className="h-full w-full object-cover" /> : <span className="flex h-full flex-col items-center justify-center text-[10px] font-bold text-signal"><Ico d="M7 3h7l5 5v13H7zM14 3v5h5" className="h-5 w-5" />PDF</span>}
                </button>
                <button type="button" onClick={() => onView(i)} className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-[13.5px] font-semibold text-ink hover:text-brand">{f.name}</span>
                  <span className="block text-[12px] text-steel">{fmtSize(f.size)}{f.w ? ` · ${f.w}×${f.h}px` : ""} · {fmtDate(f.at)}{f.by ? ` · ${f.by}` : ""}</span>
                </button>
                <a href={fileUrl(f.key, "download")} aria-label={`Download ${f.name}`} title="Download" className="flex h-8 w-8 items-center justify-center rounded-lg text-steel hover:bg-white hover:text-brand"><Ico d={I.dl} className="h-4 w-4" /></a>
                <button type="button" onClick={() => setRemoving(f.key)} aria-label={`Delete ${f.name}`} title="Delete" className="flex h-8 w-8 items-center justify-center rounded-lg text-steel hover:bg-white hover:text-signal"><Ico d={I.trash} className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        )}

        {(def.subtypes || def.expiry) && rec && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {def.subtypes && (
              <label className="text-[12.5px] font-semibold text-ink">Proof type
                <select value={rec.subtype ?? ""} onChange={(ev) => act(() => data.updateDoc(e.id, def.type, { subtype: ev.target.value }), "Saved")} className={`${inputCls} mt-1 !min-h-[38px] font-normal`}>
                  <option value="">Select…</option>{def.subtypes.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
            )}
            {def.expiry && (
              <label className="text-[12.5px] font-semibold text-ink">Valid till
                <input type="date" defaultValue={rec.expiry ?? ""} onBlur={(ev) => ev.target.value !== (rec.expiry ?? "") && act(() => data.updateDoc(e.id, def.type, { expiry: ev.target.value }), "Expiry date saved")} className={`${inputCls} mt-1 !min-h-[38px] font-normal`} />
              </label>
            )}
          </div>
        )}

        {rec?.status === "verified" && rec.verifiedBy && <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-go"><Ico d={I.shield} className="h-4 w-4" />Verified by {rec.verifiedBy} · {fmtDateTime(rec.verifiedAt!)}</p>}
        {rec?.status === "rejected" && rec.note && <p className="mt-3 rounded-lg bg-signal/[0.06] px-3 py-2 text-[12.5px] text-signal">Rejected: {rec.note}</p>}

        <div
          onDragOver={(ev) => { ev.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
          onDrop={(ev) => { ev.preventDefault(); setDrag(false); if (ev.dataTransfer.files.length) upload(ev.dataTransfer.files); }}
          className="mt-4 flex flex-wrap items-center gap-2"
        >
          <input ref={input} type="file" accept={ACCEPT} multiple={def.type !== "photo"} hidden onChange={(ev) => { if (ev.target.files?.length) upload(ev.target.files); ev.target.value = ""; }} />
          <button type="button" disabled={!!busy || !L} onClick={() => input.current?.click()} className={`${rec ? btn.ghost : btn.primary} !min-h-[38px] flex-1 border-dashed disabled:opacity-70`}>
            {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <Ico d="M12 16V4M7 9l5-5 5 5M5 20h14" className="h-4 w-4" />}
            {busy || (rec ? (def.type === "photo" ? "Replace photo" : "Add more files") : "Upload or drop file")}
          </button>
          {rec && rec.status !== "verified" && (
            <button type="button" onClick={() => act(() => data.updateDoc(e.id, def.type, { status: "verified" }), `${def.label} verified`)} className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-go px-3.5 text-[13.5px] font-semibold text-white hover:bg-[#126650]">
              <Ico d={I.check} className="h-4 w-4" />Verify
            </button>
          )}
          {rec && rec.status !== "rejected" && <button type="button" onClick={() => setRejecting(true)} className="inline-flex min-h-[38px] items-center rounded-xl px-3 text-[13.5px] font-semibold text-signal hover:bg-signal/[0.06]">Reject</button>}
        </div>
      </Card>

      <Modal open={rejecting} onClose={() => setRejecting(false)} title={`Reject ${def.label.toLowerCase()}`}>
        <div className="p-6">
          <label htmlFor={`rj-${def.type}`} className="text-[14px] font-semibold text-ink">Reason (saved on the record)</label>
          <input id={`rj-${def.type}`} value={reason} onChange={(ev) => setReason(ev.target.value)} placeholder="e.g. Blurry scan, name mismatch, expired" className={`${inputCls} mt-2`} />
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => setRejecting(false)} className={btn.ghost}>Cancel</button>
            <button type="button" onClick={() => { act(() => data.updateDoc(e.id, def.type, { status: "rejected", note: reason.trim() }), `${def.label} rejected`); setRejecting(false); setReason(""); }} className={btn.danger}>Reject</button>
          </div>
        </div>
      </Modal>
      <Modal open={!!removing} onClose={() => setRemoving(null)} title="Delete this file?">
        <div className="p-6">
          <p className="text-[15px] text-steel">The file is permanently removed from the database. This is recorded in the activity log.</p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => setRemoving(null)} className={btn.ghost}>Cancel</button>
            <button type="button" onClick={() => { const k = removing!; setRemoving(null); act(() => data.deleteFile(k), "File deleted"); }} className={btn.danger}>Delete</button>
          </div>
        </div>
      </Modal>
    </li>
  );
}

function Viewer({ e, type, start, onClose }: { e: Employee; type: DocType; start: number; onClose: () => void }) {
  const files = e.docs[type]?.files ?? [];
  const [i, setI] = useState(start);
  const [zoom, setZoom] = useState(false);
  const f = files[i];
  const label = DOCS.find((d) => d.type === type)?.label ?? "";
  useEffect(() => {
    const k = (ev: KeyboardEvent) => { if (ev.key === "ArrowRight") setI((x) => Math.min(files.length - 1, x + 1)); if (ev.key === "ArrowLeft") setI((x) => Math.max(0, x - 1)); };
    document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k);
  }, [files.length]);
  if (!f) return null;
  return (
    <Modal open onClose={onClose} title={`${label} — ${e.name}`} wide>
      <div className={`flex min-h-[60vh] items-center justify-center bg-[#1b2236] p-4 ${zoom ? "overflow-auto" : ""}`}>
        {f.mime === "application/pdf"
          ? <iframe src={fileUrl(f.key)} title={f.name} className="h-[70vh] w-full rounded-lg bg-white" />
          : <img src={fileUrl(f.key)} alt={f.name} onClick={() => setZoom((z) => !z)} className={`rounded-lg shadow-2xl ${zoom ? "max-w-none cursor-zoom-out" : "max-h-[70vh] max-w-full cursor-zoom-in object-contain"}`} />}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 text-[13.5px] text-steel">
        <span className="min-w-0 truncate"><b className="text-ink">{f.name}</b> · {fmtSize(f.size)}{f.w ? ` · ${f.w}×${f.h}px` : ""} · {fmtDateTime(f.at)}{f.by ? ` by ${f.by}` : ""}</span>
        <span className="flex items-center gap-1">
          {files.length > 1 && <>
            <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} aria-label="Previous" className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-concrete disabled:opacity-30"><Ico d={I.chevL} className="h-4 w-4" /></button>
            <span className="tabular-nums">{i + 1}/{files.length}</span>
            <button type="button" disabled={i === files.length - 1} onClick={() => setI(i + 1)} aria-label="Next" className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-concrete disabled:opacity-30"><Ico d={I.chevR} className="h-4 w-4" /></button>
          </>}
          <a href={fileUrl(f.key, "download")} className={`${btn.ghost} ml-2 !min-h-[36px] !px-3`}><Ico d={I.dl} className="h-4 w-4" />Download</a>
        </span>
      </div>
    </Modal>
  );
}

/* ───────── Activity (audit log) ───────── */
interface AuditRow { id: number; at: string; user: string; action: string; detail: string }
function Activity({ id }: { id: string }) {
  const [rows, setRows] = useState<AuditRow[] | null>(null);
  useEffect(() => { api<AuditRow[]>(`/audit?emp=${id}`).then(setRows).catch(() => setRows([])); }, [id]);
  const tone = (a: string) => (/Verified/.test(a) ? "bg-go" : /Rejected|Deleted/.test(a) ? "bg-signal" : /Uploaded|Created/.test(a) ? "bg-brand" : "bg-steel/50");
  return (
    <Card className="p-6">
      <h2 className="font-semibold text-ink">Activity log</h2>
      <p className="text-[13px] text-steel">Every change, upload, view and download of this employee's file — kept for audits.</p>
      {!rows ? <p className="py-10 text-center text-steel">Loading…</p> : rows.length === 0 ? <p className="py-10 text-center text-steel">No activity yet.</p> : (
        <ol className="relative mt-6 space-y-4 border-l-2 border-mist pl-6">
          {rows.map((r) => (
            <li key={r.id} className="relative">
              <span className={`absolute -left-[31px] top-1.5 h-3 w-3 rounded-full ring-4 ring-white ${tone(r.action)}`} />
              <p className="text-[14px]"><b className="text-ink">{r.action}</b>{r.detail && <span className="text-steel"> — {r.detail}</span>}</p>
              <p className="text-[12.5px] text-steel">{r.user} · {fmtDateTime(r.at)}</p>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

/* ───────── Helpers ───────── */
function Ring({ pct }: { pct: number }) {
  const r = 22, c = 2 * Math.PI * r;
  return (
    <span className="relative flex h-14 w-14 items-center justify-center">
      <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="28" cy="28" r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="5" />
        <circle cx="28" cy="28" r={r} fill="none" stroke={pct === 100 ? "#3DDC97" : "#F5B731"} strokeWidth="5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} style={{ transition: "stroke-dashoffset 900ms cubic-bezier(.2,.7,.2,1)" }} />
      </svg>
      <span className="text-[13px] font-bold tabular-nums">{pct}%</span>
    </span>
  );
}

function Secret({ v, masked }: { v: string; masked: string }) {
  const [show, setShow] = useState(false);
  return (
    <span className="inline-flex items-center gap-2">
      <span className="font-mono">{show ? v : masked}</span>
      <button type="button" onClick={() => setShow((s) => !s)} className="no-print rounded-md px-1.5 text-[12px] font-semibold text-brand hover:bg-brand/10">{show ? "Hide" : "Show"}</button>
    </span>
  );
}

function Section({ title, rows, onEdit }: { title: string; rows: [string, ReactNode][]; onEdit: () => void }) {
  return (
    <Card>
      <div className="flex items-center justify-between border-b border-ink/[0.07] px-6 py-4">
        <h2 className="font-semibold text-ink">{title}</h2>
        <button type="button" onClick={onEdit} className={`${btn.ghost} no-print !min-h-[36px] !px-3`}><Ico d={I.edit} className="h-4 w-4" />Edit</button>
      </div>
      <dl className="grid sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <div key={k} className="border-b border-ink/[0.05] px-6 py-3.5 sm:odd:border-r">
            <dt className="text-[12.5px] font-medium uppercase tracking-[0.05em] text-steel">{k}</dt>
            <dd className={`mt-1 text-[15px] ${v ? "text-ink" : "italic text-signal/80"}`}>{v || "Not added"}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

function PrintSheet({ e, photo }: { e: Employee; photo?: string }) {
  const docs = DOCS.filter((d) => d.required(e)).map((d) => `${d.label}: ${STATE[docState(e, d.type)].label}`).join(" · ");
  const rows: [string, string][] = [
    ["Employee ID", e.id], ["Designation", `${e.role} (${e.service})`], ["Client site", e.site], ["Date of joining", fmtDate(e.joined)],
    ["Date of birth", e.dob ? fmtDate(e.dob) : ""], ["Father / husband", e.fatherName], ["Blood group", e.bloodGroup], ["Marital status", e.maritalStatus],
    ["Mobile", e.phone], ["Email", e.email], ["Current address", e.currentAddress], ["Permanent address", e.permanentAddress],
    ["Aadhaar", e.aadhaar ? fmtAadhaar(mask(e.aadhaar)) : ""], ["PAN", e.pan], ["PF UAN", e.uan], ["ESIC IP", e.esic],
    ["Bank", e.bankName ? `${e.bankName} · ${mask(e.accountNo)} · ${e.ifsc}` : ""], ["Police verification", e.policeVerified ? `Verified${e.pvExpiry ? `, valid till ${fmtDate(e.pvExpiry)}` : ""}` : "Pending"],
    ["Emergency contact", e.emergencyName ? `${e.emergencyName} (${e.emergencyRelation}) ${e.emergencyPhone}` : ""], ["Nominee", e.nomineeName ? `${e.nomineeName} (${e.nomineeRelation})` : ""],
    ["Documents", docs],
  ];
  return (
    <section className="print-only hidden">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #D7263D", paddingBottom: 8 }}>
        <div><b style={{ fontSize: 22, color: "#1A31A3" }}>SENTINEL</b><br /><small>Security &amp; Integrated Facility Management Solution Pvt. Ltd. (formerly SNSS Global Services Pvt. Ltd.)</small></div>
        {photo && <img src={photo} alt="" style={{ width: 90, height: 110, objectFit: "cover", border: "1px solid #999" }} />}
      </div>
      <h1 style={{ fontSize: 20, margin: "12px 0" }}>Employee bio-data — {e.name}</h1>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
        <tbody>{rows.map(([k, v]) => <tr key={k}><th style={{ textAlign: "left", width: "28%", border: "1px solid #ccc", padding: 6, background: "#f4f6fc" }}>{k}</th><td style={{ border: "1px solid #ccc", padding: 6 }}>{v}</td></tr>)}</tbody>
      </table>
      <p style={{ marginTop: 40, fontSize: 12, display: "flex", justifyContent: "space-between" }}><span>Employee signature</span><span>Authorised signatory</span></p>
    </section>
  );
}

/* ───────── Contact verification (OTP) ───────── */
function ContactVerify({ e, data, toast }: { e: Employee; data: AdminData; toast: (m: string) => void }) {
  const [flow, setFlow] = useState<{ kind: "email" | "phone"; challenge: string; sentTo: string; whatsapp?: string } | null>(null);
  const [busy, setBusy] = useState("");
  const start = async (kind: "email" | "phone") => {
    setBusy(kind);
    try {
      const r = await data.verifyStart(e.id, kind);
      setFlow({ kind, ...r });
      if (r.whatsapp) window.open(r.whatsapp, "_blank", "noopener");
    } catch (err) { toast((err as Error).message); }
    setBusy("");
  };
  const Row = ({ kind, label, value, at }: { kind: "email" | "phone"; label: string; value: string; at?: string }) => (
    <li className="flex items-center gap-3 rounded-xl bg-concrete px-3.5 py-3">
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${at ? "bg-go text-white" : "bg-white text-steel ring-1 ring-ink/10"}`}><Ico d={at ? I.check : kind === "phone" ? I.phone : "M4 6h16v12H4zM4 7l8 6 8-6"} className="h-4 w-4" /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13.5px] font-semibold text-ink">{label}</span>
        <span className="block truncate text-[12.5px] text-steel">{value || "Not added"}{at ? ` · verified ${fmtDate(at)}` : ""}</span>
      </span>
      {!at && value && <button type="button" disabled={!!busy} onClick={() => start(kind)} className={`${btn.ghost} !min-h-[34px] !px-3 text-[13px]`}>{busy === kind ? "Sending…" : "Verify"}</button>}
    </li>
  );
  return (
    <Card className="p-6">
      <h2 className="font-semibold text-ink">Contact verification</h2>
      <p className="text-[13px] text-steel">Confirms the employee really owns this mobile and email.</p>
      <ul className="mt-4 space-y-2">
        <Row kind="phone" label="Mobile" value={e.phone} at={e.phoneVerifiedAt} />
        <Row kind="email" label="Email" value={e.email} at={e.emailVerifiedAt} />
      </ul>
      <Modal open={!!flow} onClose={() => setFlow(null)} title={flow?.kind === "phone" ? "Verify mobile number" : "Verify email address"}>
        {flow && (
          <div className="px-6 pb-6">
            <OtpStep sentTo={flow.sentTo} title={flow.kind === "phone" ? "Code sent via WhatsApp" : "Code sent by email"}
              note={flow.kind === "phone"
                ? `WhatsApp opened with a message for ${flow.sentTo}. Send it, then ask the employee to read the 6-digit code back to you.`
                : `Ask ${e.name.split(" ")[0]} to open the email sent to ${flow.sentTo} and tell you the 6-digit code.`}
              onVerify={async (code) => { await data.verifyConfirm(e.id, flow.kind, flow.challenge, code); toast(flow.kind === "phone" ? "Mobile number verified" : "Email verified"); setFlow(null); }}
              onResend={async () => { const r = await data.verifyStart(e.id, flow.kind); setFlow({ kind: flow.kind, ...r }); if (r.whatsapp) window.open(r.whatsapp, "_blank", "noopener"); }} />
            {flow.whatsapp && <a href={flow.whatsapp} target="_blank" rel="noopener noreferrer" className="mt-3 block text-center text-[13px] font-semibold text-brand hover:underline">Open WhatsApp again</a>}
          </div>
        )}
      </Modal>
    </Card>
  );
}
