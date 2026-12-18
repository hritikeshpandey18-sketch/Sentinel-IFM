import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router";
import { DOCS, age, api, docProgress, docState, fileUrl, fmtAadhaar, revealField, type AdminData, type DocType, type Employee } from "./store";
import { fmtDate } from "./EmployeeFile";
import { fmtSize } from "./files";
import { Avatar, Card, I, Ico, btn, inputCls } from "./ui";

type Item = { e: Employee; type: DocType };
type View = "verify" | "rejected" | "expiry" | "missing" | "checks";
const label = (t: DocType) => DOCS.find((d) => d.type === t)?.label ?? t;

/** What to compare on each document. */
const CHECKS: Partial<Record<DocType, string[]>> = {
  photo: ["Face is clear, recent, plain background", "Matches the person who came for joining"],
  aadhaar: ["Name and date of birth match the record", "Last 4 digits match the Aadhaar number entered", "Both sides uploaded, nothing cut off"],
  pan: ["Name and father's name match", "PAN number matches exactly", "Not a photocopy of a photocopy"],
  address: ["Address matches the current address", "Bill / document is less than 3 months old (bills)"],
  police: ["Issued by a police station, stamped and signed", "Name matches", "Still valid — set the expiry date"],
  bank: ["Account holder name matches", "Account number and IFSC match what was entered"],
  appointment: ["Signed by the employee on every page", "Designation and joining date match"],
  pfForms: ["Form 2 nominee matches the nominee entered", "Form 11 signed"],
  dl: ["Licence class covers the vehicle", "Valid — set the expiry date"],
  medical: ["Issued by a registered doctor", "Fit for food handling", "Set the expiry date"],
};
function compare(e: Employee, t: DocType): [string, ReactNode][] {
  const base: [string, ReactNode][] = [["Name", e.name]];
  switch (t) {
    case "photo": return [...base, ["Gender", e.gender === "F" ? "Female" : "Male"], ["Age", e.dob ? `${age(e.dob)} yrs` : "—"]];
    case "aadhaar": return [...base, ["Date of birth", fmtDate(e.dob) || "—"], ["Gender", e.gender === "F" ? "Female" : "Male"], ["Aadhaar", e.aadhaar ? <Reveal id={e.id} field="aadhaar" masked={fmtAadhaar(e.aadhaar)} /> : "Not entered"], ["Address", e.currentAddress || "—"]];
    case "pan": return [...base, ["Father / husband", e.fatherName || "—"], ["Date of birth", fmtDate(e.dob) || "—"], ["PAN", e.pan || "Not entered"]];
    case "address": return [...base, ["Current address", e.currentAddress || "—"], ["Permanent address", e.permanentAddress || "—"]];
    case "police": return [...base, ["Certificate no.", e.pvCertNo || "—"], ["Police station", e.pvStation || "—"], ["Issued", fmtDate(e.pvDate) || "—"]];
    case "bank": return [["Account holder", e.accountHolder || e.name], ["Bank", e.bankName || "—"], ["Account", e.accountNo ? <Reveal id={e.id} field="accountNo" masked={e.accountNo} /> : "Not entered"], ["IFSC", e.ifsc || "—"]];
    case "appointment": return [...base, ["Designation", e.role], ["Site", e.site], ["Joined", fmtDate(e.joined)]];
    case "pfForms": return [...base, ["UAN", e.uan || "—"], ["Nominee", e.nomineeName ? `${e.nomineeName} (${e.nomineeRelation})` : "—"]];
    case "dl": return [...base, ["Licence no.", e.dlNumber || "—"], ["Valid till", fmtDate(e.dlExpiry) || "—"]];
    default: return [...base, ["Designation", e.role]];
  }
}

export function Reveal({ id, field, masked }: { id: string; field: "aadhaar" | "accountNo"; masked: string }) {
  const [v, setV] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span className="font-mono">{v ? (field === "aadhaar" ? fmtAadhaar(v) : v) : masked}</span>
      <button type="button" disabled={busy} onClick={async () => { if (v) { setV(null); return; } setBusy(true); try { setV(await revealField(id, field)); } finally { setBusy(false); } }}
        className="no-print rounded-md px-1.5 text-[12px] font-semibold text-brand hover:bg-brand/10" title="Showing the full number is recorded in the activity log">
        {busy ? "…" : v ? "Hide" : "Show (logged)"}
      </button>
    </span>
  );
}

export function Review({ data, toast }: { data: AdminData; toast: (m: string) => void }) {
  const [params, setParams] = useSearchParams();
  const view = (params.get("view") as View) || "verify";
  const setView = (v: View) => setParams({ tab: "review", view: v });
  const emps = data.employees.filter((e) => e.status !== "Inactive");

  const pending: Item[] = useMemo(() => emps.flatMap((e) => DOCS.filter((d) => docState(e, d.type) === "uploaded").map((d) => ({ e, type: d.type })))
    .sort((a, b) => (a.e.docs[a.type]!.files.at(-1)!.at < b.e.docs[b.type]!.files.at(-1)!.at ? -1 : 1)), [emps]);
  const rejected: Item[] = emps.flatMap((e) => DOCS.filter((d) => docState(e, d.type) === "rejected").map((d) => ({ e, type: d.type })));
  const expiry: Item[] = emps.flatMap((e) => DOCS.filter((d) => ["expired", "expiring"].includes(docState(e, d.type))).map((d) => ({ e, type: d.type })));
  const missing = emps.map((e) => ({ e, p: docProgress(e) })).filter((x) => x.p.missing.length).sort((a, b) => b.p.missing.length - a.p.missing.length);
  const [dups, setDups] = useState<{ field: string; value: string; employees: { id: string; name: string }[] }[] | null>(null);
  useEffect(() => { api<{ duplicates: typeof dups }>("/checks").then((r) => setDups(r.duplicates)).catch(() => setDups([])); }, [data.employees]);
  const unverifiedContacts = emps.filter((e) => !e.phoneVerifiedAt || (e.email && !e.emailVerifiedAt)).length;

  const tabs: [View, string, number][] = [
    ["verify", "To verify", pending.length], ["rejected", "Rejected", rejected.length], ["expiry", "Expired / expiring", expiry.length],
    ["missing", "Missing documents", missing.length], ["checks", "Data checks", (dups?.length ?? 0)],
  ];
  const openEmp = (id: string, docs = false) => setParams(docs ? { tab: "employees", id, view: "Documents" } : { tab: "employees", id });

  return (
    <div className="page-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-[1.9rem] text-ink">Verification</h1>
          <p className="text-[14.5px] text-steel">Check every employee's documents and details in one place.</p>
        </div>
        <a href="/api/admin/export/all.zip" className={btn.ghost}><Ico d={I.dl} className="h-4 w-4" />Full backup (ZIP)</a>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">
        {tabs.map(([k, l, n]) => (
          <button key={k} type="button" onClick={() => setView(k)} aria-pressed={view === k}
            className={`rounded-2xl p-4 text-left ring-1 transition hover:-translate-y-0.5 ${view === k ? "bg-ink text-white ring-ink shadow-lg" : "bg-white text-ink ring-ink/[0.07]"}`}>
            <p className={`text-[13px] font-medium ${view === k ? "text-white/70" : "text-steel"}`}>{l}</p>
            <p className="display mt-1 text-[1.8rem] tabular-nums">{n}</p>
          </button>
        ))}
      </div>

      <div className="mt-6">
        {view === "verify" && <Queue items={pending} data={data} toast={toast} openEmp={openEmp} />}
        {view === "rejected" && <ItemList items={rejected} empty="No rejected documents." openEmp={openEmp} note={(it) => it.e.docs[it.type]?.note} />}
        {view === "expiry" && <ItemList items={expiry} empty="Nothing expired or expiring in the next 30 days." openEmp={openEmp} note={(it) => `${docState(it.e, it.type) === "expired" ? "Expired" : "Expires"} ${fmtDate(it.e.docs[it.type]?.expiry ?? "")}`} />}
        {view === "missing" && (
          <Card>
            <ul className="divide-y divide-ink/[0.06]">
              {missing.map(({ e, p }) => (
                <li key={e.id} className="flex flex-wrap items-center gap-4 px-5 py-3.5">
                  <Avatar name={e.name} />
                  <div className="min-w-[180px] flex-1"><p className="font-semibold text-ink">{e.name}</p><p className="text-[12.5px] text-steel">{e.id} · {e.role}</p></div>
                  <div className="flex max-w-[520px] flex-wrap gap-1.5">{p.missing.map((m) => <span key={m} className="rounded-full bg-signal/[0.07] px-2.5 py-0.5 text-[12px] font-medium text-signal">{m}</span>)}</div>
                  <button type="button" onClick={() => openEmp(e.id, true)} className={`${btn.ghost} !min-h-[36px]`}>Upload</button>
                </li>
              ))}
              {missing.length === 0 && <li className="p-10 text-center font-semibold text-go">Every employee has all required documents.</li>}
            </ul>
          </Card>
        )}
        {view === "checks" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-6">
              <h2 className="font-semibold text-ink">Duplicate details</h2>
              <p className="text-[13px] text-steel">The same Aadhaar, PAN, UAN, ESIC, bank account or mobile number on more than one employee — a common sign of a typo or a proxy worker.</p>
              <ul className="mt-4 space-y-2">
                {dups === null ? <li className="text-steel">Checking…</li> : dups.length === 0 ? <li className="rounded-xl bg-go/[0.07] p-4 text-[14px] font-semibold text-go">No duplicates found.</li> : dups.map((d, i) => (
                  <li key={i} className="rounded-xl bg-signal/[0.05] p-3 ring-1 ring-signal/15">
                    <p className="text-[14px] font-semibold text-ink">{d.field} <span className="font-mono text-steel">{d.value}</span></p>
                    <div className="mt-1.5 flex flex-wrap gap-2">{d.employees.map((x) => <button key={x.id} type="button" onClick={() => openEmp(x.id)} className="rounded-full bg-white px-2.5 py-0.5 text-[12.5px] font-medium text-brand ring-1 ring-ink/10 hover:bg-concrete">{x.id} · {x.name}</button>)}</div>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="p-6">
              <h2 className="font-semibold text-ink">Record health</h2>
              <ul className="mt-4 space-y-2 text-[14px]">
                {[
                  ["Aadhaar number not entered", emps.filter((e) => !e.aadhaar).length],
                  ["PAN not entered", emps.filter((e) => !e.pan).length],
                  ["PF UAN not entered", emps.filter((e) => !e.uan).length],
                  ["Police verification not verified", emps.filter((e) => !e.policeVerified).length],
                  ["Mobile not verified by OTP", emps.filter((e) => !e.phoneVerifiedAt).length],
                  ["Email not verified by OTP", emps.filter((e) => e.email && !e.emailVerifiedAt).length],
                ].map(([t, n]) => (
                  <li key={t as string} className="flex items-center justify-between rounded-xl bg-concrete px-4 py-2.5">
                    <span className="text-ink">{t}</span><span className={`font-semibold tabular-nums ${n ? "text-signal" : "text-go"}`}>{n as number}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[12.5px] text-steel">{unverifiedContacts} employees still need a contact check. Open an employee → Overview → <b>Verify mobile / email</b>.</p>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

function ItemList({ items, empty, openEmp, note }: { items: Item[]; empty: string; openEmp: (id: string, docs?: boolean) => void; note: (it: Item) => string | undefined }) {
  return (
    <Card>
      <ul className="divide-y divide-ink/[0.06]">
        {items.map((it) => (
          <li key={it.e.id + it.type} className="flex flex-wrap items-center gap-4 px-5 py-3.5">
            <Avatar name={it.e.name} />
            <div className="min-w-[180px] flex-1"><p className="font-semibold text-ink">{it.e.name} · {label(it.type)}</p><p className="text-[12.5px] text-steel">{it.e.id} · {note(it)}</p></div>
            <button type="button" onClick={() => openEmp(it.e.id, true)} className={`${btn.ghost} !min-h-[36px]`}>Open documents</button>
          </li>
        ))}
        {items.length === 0 && <li className="p-10 text-center font-semibold text-go">{empty}</li>}
      </ul>
    </Card>
  );
}

const REASONS = ["Blurry / unreadable", "Name doesn't match", "Number doesn't match", "Expired", "Wrong document", "Page missing"];

function Queue({ items, data, toast, openEmp }: { items: Item[]; data: AdminData; toast: (m: string) => void; openEmp: (id: string, docs?: boolean) => void }) {
  const [idx, setIdx] = useState(0);
  const [fileIdx, setFileIdx] = useState(0);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [zoom, setZoom] = useState(false);
  const cur = items[Math.min(idx, items.length - 1)];
  const files = cur ? cur.e.docs[cur.type]?.files ?? [] : [];
  const f = files[Math.min(fileIdx, files.length - 1)];
  useEffect(() => { setFileIdx(0); setRejecting(false); setReason(""); setZoom(false); }, [cur?.e.id, cur?.type]);

  const act = useCallback(async (status: "verified" | "rejected") => {
    if (!cur || busy) return;
    if (status === "rejected" && !reason.trim()) { setRejecting(true); return; }
    setBusy(true);
    try {
      await data.updateDoc(cur.e.id, cur.type, status === "verified" ? { status } : { status, note: reason.trim() });
      toast(`${label(cur.type)} of ${cur.e.name} ${status === "verified" ? "verified" : "rejected"}`);
      setRejecting(false); setReason("");
    } catch (e) { toast((e as Error).message); }
    setBusy(false);
  }, [cur, busy, reason, data, toast]);

  useEffect(() => {
    const k = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement).tagName === "INPUT" || ev.ctrlKey || ev.metaKey) return;
      if (ev.key === "a" || ev.key === "A") act("verified");
      else if (ev.key === "r" || ev.key === "R") setRejecting(true);
      else if (ev.key === "ArrowDown" || ev.key === "j") setIdx((i) => Math.min(items.length - 1, i + 1));
      else if (ev.key === "ArrowUp" || ev.key === "k") setIdx((i) => Math.max(0, i - 1));
      else if (ev.key === "ArrowRight") setFileIdx((i) => Math.min(files.length - 1, i + 1));
      else if (ev.key === "ArrowLeft") setFileIdx((i) => Math.max(0, i - 1));
    };
    document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k);
  }, [act, items.length, files.length]);

  if (!cur) return <Card className="p-12 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-go/10 text-go"><Ico d={I.check} className="h-7 w-7" /></span><p className="mt-4 text-[1.1rem] font-semibold text-ink">All caught up</p><p className="text-steel">No documents are waiting for verification.</p></Card>;

  return (
    <div className="grid gap-5 xl:grid-cols-[300px_1fr]">
      {/* Queue */}
      <Card className="max-h-[78vh] overflow-y-auto">
        <p className="sticky top-0 z-10 border-b border-ink/[0.07] bg-white px-4 py-3 text-[12px] font-bold uppercase tracking-[0.08em] text-steel">{items.length} waiting · oldest first</p>
        <ul>
          {items.map((it, i) => (
            <li key={it.e.id + it.type}>
              <button type="button" onClick={() => setIdx(i)} className={`flex w-full items-center gap-3 border-l-[3px] px-4 py-3 text-left transition ${it === cur ? "border-brand bg-brand/[0.06]" : "border-transparent hover:bg-concrete"}`}>
                <Avatar name={it.e.name} size={32} />
                <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-semibold text-ink">{it.e.name}</span><span className="block truncate text-[12.5px] text-steel">{label(it.type)} · {fmtDate(it.e.docs[it.type]!.files.at(-1)!.at)}</span></span>
              </button>
            </li>
          ))}
        </ul>
      </Card>

      {/* Checker */}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/[0.07] px-5 py-4">
          <div>
            <p className="text-[12.5px] font-semibold uppercase tracking-[0.08em] text-brand">{label(cur.type)}</p>
            <h2 className="display text-[1.4rem] text-ink">{cur.e.name} <span className="font-mono text-[14px] font-normal text-steel">{cur.e.id}</span></h2>
          </div>
          <button type="button" onClick={() => openEmp(cur.e.id)} className={`${btn.ghost} !min-h-[36px]`}>Open full file</button>
        </div>
        <div className="grid lg:grid-cols-[1.4fr_1fr]">
          <div className="bg-[#1b2236]">
            <div className={`flex h-[58vh] items-center justify-center p-3 ${zoom ? "overflow-auto" : ""}`}>
              {!f ? null : f.mime === "application/pdf"
                ? <iframe key={f.key} src={fileUrl(f.key)} title={f.name} className="h-full w-full rounded-lg bg-white" />
                : <img key={f.key} src={fileUrl(f.key)} alt={f.name} onClick={() => setZoom((z) => !z)} className={`rounded-lg shadow-2xl ${zoom ? "max-w-none cursor-zoom-out" : "max-h-full max-w-full cursor-zoom-in object-contain"}`} />}
            </div>
            <div className="flex items-center gap-2 overflow-x-auto border-t border-white/10 px-3 py-2">
              {files.map((x, i) => (
                <button key={x.key} type="button" onClick={() => setFileIdx(i)} className={`h-12 w-14 shrink-0 overflow-hidden rounded-md ring-2 ${i === fileIdx ? "ring-hivis" : "ring-transparent opacity-60 hover:opacity-100"}`}>
                  {x.mime.startsWith("image/") ? <img src={fileUrl(x.key, "thumb")} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center bg-white text-[10px] font-bold text-signal">PDF</span>}
                </button>
              ))}
              {f && <span className="ml-auto whitespace-nowrap text-[12px] text-white/60">{f.name} · {fmtSize(f.size)}{f.w ? ` · ${f.w}×${f.h}` : ""}</span>}
            </div>
          </div>
          <div className="flex flex-col p-5">
            <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-steel">Compare with the record</p>
            <dl className="mt-3 divide-y divide-ink/[0.06] rounded-xl bg-concrete px-4">
              {compare(cur.e, cur.type).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5 text-[14px]"><dt className="text-steel">{k}</dt><dd className="text-right font-semibold text-ink">{v}</dd></div>
              ))}
            </dl>
            {CHECKS[cur.type] && (
              <>
                <p className="mt-5 text-[12px] font-bold uppercase tracking-[0.08em] text-steel">Check that</p>
                <ul className="mt-2 space-y-1.5 text-[13.5px] text-ink">{CHECKS[cur.type]!.map((c) => <li key={c} className="flex gap-2"><Ico d={I.check} className="mt-0.5 h-4 w-4 shrink-0 text-go" />{c}</li>)}</ul>
              </>
            )}
            {rejecting && (
              <div className="page-in mt-5 rounded-xl bg-signal/[0.05] p-3 ring-1 ring-signal/20">
                <p className="text-[13px] font-semibold text-ink">Reason for rejection</p>
                <div className="mt-2 flex flex-wrap gap-1.5">{REASONS.map((x) => <button key={x} type="button" onClick={() => setReason(x)} className={`rounded-full px-2.5 py-1 text-[12px] font-medium ring-1 ${reason === x ? "bg-signal text-white ring-signal" : "bg-white text-ink ring-ink/10"}`}>{x}</button>)}</div>
                <input autoFocus value={reason} onChange={(e) => setReason(e.target.value)} onKeyDown={(e) => e.key === "Enter" && act("rejected")} placeholder="Or type a reason" className={`${inputCls} mt-2 !min-h-[38px]`} />
              </div>
            )}
            <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
              <button type="button" disabled={busy} onClick={() => act("rejected")} className={`${btn.ghost} !border-signal/30 !text-signal`}>{rejecting ? "Confirm reject" : "Reject"} <kbd className="rounded bg-signal/10 px-1.5 text-[11px]">R</kbd></button>
              <button type="button" disabled={busy} onClick={() => act("verified")} className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-go px-4 text-[14px] font-semibold text-white shadow-[0_3px_0_#0E5A45] transition hover:-translate-y-0.5">
                <Ico d={I.check} className="h-4 w-4" />Verify <kbd className="rounded bg-white/20 px-1.5 text-[11px]">A</kbd>
              </button>
            </div>
            <p className="mt-3 text-center text-[12px] text-steel">↑ ↓ next employee · ← → pages · click image to zoom</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
