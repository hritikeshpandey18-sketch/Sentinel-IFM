import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useSearchParams } from "react-router";
import {
  SERVICES, SITES, blankEmployee, docProgress, download, inr, isMasked, nextId, payslip, toCSV, validAadhaar, validIFSC, validPAN, validPhone,
  type AdminData, type Employee, type Status,
} from "./store";
import { EmployeeFile, fmtDate, usePhoto } from "./EmployeeFile";
import { Avatar, Card, I, Ico, Modal, StatusBadge, btn, inputCls } from "./ui";

const PAGE = 10;

function Filter({ label, value, set, opts }: { label: string; value: string; set: (v: string) => void; opts: readonly string[] }) {
  return (
    <label className="relative">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => set(e.target.value)} className={`${inputCls} appearance-none pr-9 font-medium`}>
        <option value="All">{label}: All</option>
        {opts.map((o) => <option key={o}>{o}</option>)}
      </select>
      <Ico d="M6 9l6 6 6-6" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
    </label>
  );
}

function RowAvatar({ e }: { e: Employee }) {
  const photo = usePhoto(e);
  return photo ? <img src={photo} alt="" className="h-9 w-9 rounded-full object-cover" /> : <Avatar name={e.name} />;
}

export function Employees({ data, toast, admin }: { data: AdminData; toast: (m: string) => void; admin: string }) {
  const { employees, upsert, remove, setStatus } = data;
  const [params, setParams] = useSearchParams();
  const openId = params.get("id");
  const [q, setQ] = useState("");
  const [svc, setSvc] = useState("All");
  const [site, setSite] = useState("All");
  const [st, setSt] = useState("All");
  const [docs, setDocs] = useState("All");
  const [sort, setSort] = useState<"name" | "joined" | "gross">("name");
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState<string[]>([]);
  const [editing, setEditing] = useState<{ e: Employee; isNew: boolean; section?: string } | null>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);

  const open = (id: string | null, docsTab = false) => {
    const p: Record<string, string> = { tab: "employees" };
    if (id) p.id = id;
    if (docsTab) p.view = "Documents";
    setParams(p); window.scrollTo(0, 0);
  };

  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    return employees
      .filter((e) => (svc === "All" || e.service === svc) && (site === "All" || e.site === site) && (st === "All" || e.status === st))
      .filter((e) => { if (docs === "All") return true; const p = docProgress(e); return docs === "Complete" ? p.done === p.total : p.done < p.total; })
      .filter((e) => !n || `${e.name} ${e.id} ${e.phone} ${e.role} ${e.site} ${e.pan} ${e.uan}`.toLowerCase().includes(n))
      .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : sort === "joined" ? b.joined.localeCompare(a.joined) : b.gross - a.gross));
  }, [employees, q, svc, site, st, docs, sort]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const cur = Math.min(page, pages - 1);
  const shown = rows.slice(cur * PAGE, cur * PAGE + PAGE);
  const allOnPage = shown.length > 0 && shown.every((e) => sel.includes(e.id));
  const reset = (f: (v: string) => void) => (v: string) => { f(v); setPage(0); };

  const doRemove = async (ids: string[]) => { await remove(ids); toast(`Deleted ${ids.length} employee${ids.length > 1 ? "s" : ""} and their documents`); setSel([]); };

  const exportCsv = () => {
    download(`sentinel-employees-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(rows.map((e) => {
      const p = docProgress(e);
      return {
        ID: e.id, Name: e.name, Gender: e.gender, DOB: e.dob, Father: e.fatherName, Phone: e.phone, Email: e.email, Service: e.service, Role: e.role, Site: e.site,
        Joined: e.joined, Status: e.status, Gross: e.gross, Basic: e.basic, PAN: e.pan, Aadhaar_last4: e.aadhaar.slice(-4), UAN: e.uan, ESIC: e.esic,
        Bank: e.bankName, IFSC: e.ifsc, PoliceVerified: e.policeVerified ? "Yes" : "No", PV_valid_till: e.pvExpiry, Docs: `${p.done}/${p.total}`,
        CurrentAddress: e.currentAddress, Emergency: `${e.emergencyName} ${e.emergencyPhone}`,
      };
    })));
    toast(`Exported ${rows.length} employees`);
  };

  const current = openId ? employees.find((e) => e.id === openId) : undefined;
  const form = editing && (
    <EmployeeForm key={editing.e.id} initial={editing.e} isNew={editing.isNew} section={editing.section} onClose={() => setEditing(null)}
      onSave={async (e) => {
        try { await upsert(e); } catch (err) { toast((err as Error).message); return; }
        const isNew = editing.isNew; setEditing(null);
        toast(isNew ? `${e.name} saved — now upload documents` : `${e.name} updated`);
        if (isNew) open(e.id, true);
      }} />
  );

  if (current) {
    return (
      <>
        <EmployeeFile key={current.id + (params.get("view") ?? "")} emp={current} data={data} admin={admin} toast={toast}
          startTab={params.get("view") === "Documents" ? "Documents" : "Overview"}
          onBack={() => open(null)} onEdit={(section) => setEditing({ e: current, isNew: false, section })} />
        {form}
      </>
    );
  }

  return (
    <div className="page-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-[1.9rem] text-ink">Employees</h1>
          <p className="text-[14.5px] text-steel">{employees.length} people across {new Set(employees.map((e) => e.site)).size} sites · click a name for the full employee file</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={exportCsv} className={btn.ghost}><Ico d={I.dl} className="h-4 w-4" />Export CSV</button>
          <a href="/api/admin/export/all.zip" className={btn.ghost} title="Every employee's details and documents, in one folder per employee"><Ico d={I.dl} className="h-4 w-4" />Full backup (ZIP)</a>
          <button type="button" onClick={() => setEditing({ e: blankEmployee(nextId(employees)), isNew: true })} className={btn.gold}><Ico d={I.plus} className="h-4 w-4" />Add employee</button>
        </div>
      </div>

      <Card className="mt-6">
        <div className="flex flex-wrap items-center gap-3 border-b border-ink/[0.07] p-4">
          <label className="relative min-w-[220px] flex-1">
            <span className="sr-only">Search employees</span>
            <Ico d={I.search} className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
            <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Search name, ID, phone, PAN, UAN…" className={`${inputCls} pl-9`} />
          </label>
          <Filter label="Service" value={svc} set={reset(setSvc)} opts={SERVICES} />
          <Filter label="Site" value={site} set={reset(setSite)} opts={SITES} />
          <Filter label="Status" value={st} set={reset(setSt)} opts={["Active", "On leave", "Inactive"]} />
          <Filter label="Documents" value={docs} set={reset(setDocs)} opts={["Complete", "Incomplete"]} />
          <label className="relative">
            <span className="sr-only">Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className={`${inputCls} appearance-none pr-9 font-medium`}>
              <option value="name">Sort: Name</option><option value="joined">Sort: Newest</option><option value="gross">Sort: Salary</option>
            </select>
            <Ico d="M6 9l6 6 6-6" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
          </label>
        </div>

        {sel.length > 0 && (
          <div className="page-in flex flex-wrap items-center gap-2 border-b border-ink/[0.07] bg-brand/[0.05] px-4 py-2.5 text-[14px]">
            <b className="mr-2 text-ink">{sel.length} selected</b>
            {(["Active", "On leave", "Inactive"] as Status[]).map((s) => (
              <button key={s} type="button" onClick={() => { setStatus(sel, s); toast(`${sel.length} marked ${s}`); setSel([]); }} className="rounded-lg bg-white px-3 py-1.5 font-medium ring-1 ring-ink/10 hover:bg-concrete">Mark {s}</button>
            ))}
            <button type="button" onClick={() => setConfirm(sel)} className="rounded-lg bg-white px-3 py-1.5 font-medium text-signal ring-1 ring-signal/30 hover:bg-signal/5">Delete</button>
            <button type="button" onClick={() => setSel([])} className="ml-auto text-steel hover:text-ink">Clear</button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-[14px]">
            <thead className="bg-concrete text-[12px] font-semibold uppercase tracking-[0.06em] text-steel">
              <tr>
                <th className="w-10 px-4 py-3"><input type="checkbox" aria-label="Select page" checked={allOnPage} onChange={(e) => setSel(e.target.checked ? [...new Set([...sel, ...shown.map((x) => x.id)])] : sel.filter((id) => !shown.some((x) => x.id === id)))} className="h-4 w-4 accent-[#2046D0]" /></th>
                <th className="px-3 py-3">Employee</th><th className="px-3 py-3">Role</th><th className="px-3 py-3">Site</th>
                <th className="px-3 py-3">Joined</th><th className="px-3 py-3 text-right">Gross / mo</th><th className="px-3 py-3">Documents</th><th className="px-3 py-3">KYC</th><th className="px-3 py-3">Status</th><th className="px-3 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/[0.06]">
              {shown.map((e) => {
                const p = docProgress(e);
                const pct = p.total ? (p.done / p.total) * 100 : 0;
                const kyc = [!e.aadhaar && "Aadhaar", !e.pan && "PAN", !e.uan && "UAN", e.gross <= 21000 && !e.esic && "ESIC", !e.policeVerified && "Police"].filter(Boolean) as string[];
                return (
                  <tr key={e.id} className={`group transition-colors hover:bg-concrete/70 ${sel.includes(e.id) ? "bg-brand/[0.04]" : ""}`}>
                    <td className="px-4 py-3"><input type="checkbox" aria-label={`Select ${e.name}`} checked={sel.includes(e.id)} onChange={(ev) => setSel(ev.target.checked ? [...sel, e.id] : sel.filter((x) => x !== e.id))} className="h-4 w-4 accent-[#2046D0]" /></td>
                    <td className="px-3 py-3">
                      <button type="button" onClick={() => open(e.id)} className="flex items-center gap-3 text-left">
                        <RowAvatar e={e} />
                        <span><span className="block font-semibold text-ink group-hover:text-brand">{e.name}</span><span className="block font-mono text-[12px] text-steel">{e.id}</span></span>
                      </button>
                    </td>
                    <td className="px-3 py-3"><span className="block text-ink">{e.role}</span><span className="text-[12.5px] text-steel">{e.service}</span></td>
                    <td className="px-3 py-3 text-ink">{e.site}</td>
                    <td className="px-3 py-3 tabular-nums text-steel">{fmtDate(e.joined)}</td>
                    <td className="px-3 py-3 text-right font-semibold tabular-nums text-ink">{inr(e.gross)}</td>
                    <td className="px-3 py-3">
                      <button type="button" onClick={() => open(e.id, true)} className="block w-[120px] text-left" title={p.missing.length ? `Missing: ${p.missing.join(", ")}` : "All required documents uploaded"}>
                        <span className="flex justify-between text-[12px]"><span className="font-semibold text-ink">{p.done}/{p.total}</span><span className="text-steel">{p.verified} verified</span></span>
                        <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-mist"><span className={`block h-full rounded-full ${pct === 100 ? "bg-go" : pct >= 50 ? "bg-brand" : "bg-signal"}`} style={{ width: `${pct}%` }} /></span>
                      </button>
                    </td>
                    <td className="px-3 py-3">
                      {kyc.length === 0
                        ? <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-go"><Ico d={I.check} className="h-4 w-4" />Complete</span>
                        : <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-signal" title={`Missing: ${kyc.join(", ")}`}><Ico d={I.alert} className="h-4 w-4" />{kyc.length} missing</span>}
                    </td>
                    <td className="px-3 py-3"><StatusBadge s={e.status} /></td>
                    <td className="px-3 py-3">
                      <div className="flex justify-end gap-1 opacity-60 transition-opacity group-hover:opacity-100">
                        <button type="button" onClick={() => setEditing({ e, isNew: false })} aria-label={`Edit ${e.name}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-steel hover:bg-white hover:text-brand"><Ico d={I.edit} className="h-4 w-4" /></button>
                        <button type="button" onClick={() => setConfirm([e.id])} aria-label={`Delete ${e.name}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-steel hover:bg-white hover:text-signal"><Ico d={I.trash} className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {shown.length === 0 && (
                <tr><td colSpan={10} className="px-4 py-16 text-center text-steel">
                  <Ico d={I.users} className="mx-auto h-10 w-10 text-ink/20" />
                  <p className="mt-3 font-semibold text-ink">No employees match</p>
                  <p className="text-[13.5px]">Try clearing a filter or search.</p>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-ink/[0.07] px-4 py-3 text-[13.5px] text-steel">
          <span>{rows.length ? `${cur * PAGE + 1}–${Math.min(rows.length, cur * PAGE + PAGE)} of ${rows.length}` : "0 results"}</span>
          <div className="flex items-center gap-1">
            <button type="button" disabled={cur === 0} onClick={() => setPage(cur - 1)} aria-label="Previous page" className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-concrete disabled:opacity-30"><Ico d={I.chevL} className="h-4 w-4" /></button>
            {Array.from({ length: pages }, (_, i) => (
              <button key={i} type="button" onClick={() => setPage(i)} aria-current={i === cur ? "page" : undefined} className={`h-8 min-w-8 rounded-lg px-2 font-semibold ${i === cur ? "bg-ink text-white" : "hover:bg-concrete"}`}>{i + 1}</button>
            ))}
            <button type="button" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)} aria-label="Next page" className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-concrete disabled:opacity-30"><Ico d={I.chevR} className="h-4 w-4" /></button>
          </div>
        </div>
      </Card>

      {form}
      <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Delete employee records?">
        <div className="p-6">
          <p className="text-[15px] text-steel">This permanently removes {confirm?.length === 1 ? employees.find((x) => x.id === confirm[0])?.name : `${confirm?.length} employees`} and all their uploaded documents. To keep history, mark them <b>Inactive</b> instead.</p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => { if (confirm) { setStatus(confirm, "Inactive"); toast("Marked inactive"); setSel([]); } setConfirm(null); }} className={btn.ghost}>Mark inactive</button>
            <button type="button" onClick={() => { if (confirm) doRemove(confirm); setConfirm(null); }} className={btn.danger}>Delete</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* ───────── Add / edit form ───────── */
const SECTIONS = ["Basic", "Personal", "Job", "KYC", "Bank"] as const;
type Section = (typeof SECTIONS)[number];
const FIELD_SECTION: Record<string, Section> = {
  name: "Basic", phone: "Basic", altPhone: "Basic", email: "Basic", dob: "Basic",
  emergencyPhone: "Personal", role: "Job", gross: "Job", basic: "Job",
  aadhaar: "KYC", pan: "KYC", uan: "KYC", esic: "KYC", pvExpiry: "KYC", ifsc: "Bank", accountNo: "Bank",
};

function Field({ k, label, err, children, span = false, hint }: { k: string; label: string; err: Record<string, string>; children: ReactNode; span?: boolean; hint?: string }) {
  return (
    <div className={span ? "sm:col-span-2" : ""}>
      <label htmlFor={`f-${k}`} className="mb-1.5 block text-[13px] font-semibold text-ink">{label}</label>
      {children}
      {err[k] ? <p className="mt-1 text-[12.5px] font-medium text-signal">{err[k]}</p> : hint && <p className="mt-1 text-[12px] text-steel">{hint}</p>}
    </div>
  );
}

function EmployeeForm({ initial, isNew, section, onClose, onSave }: { initial: Employee; isNew: boolean; section?: string; onClose: () => void; onSave: (e: Employee) => void | Promise<void> }) {
  const [f, setF] = useState<Employee>(initial);
  const [err, setErr] = useState<Record<string, string>>({});
  const [tab, setTab] = useState<Section>((SECTIONS as readonly string[]).includes(section ?? "") ? (section as Section) : "Basic");
  const set = <K extends keyof Employee>(k: K, v: Employee[K]) => setF((x) => ({ ...x, [k]: v }));
  const cls = (k: string) => `${inputCls} ${err[k] ? "!border-signal" : ""}`;
  const txt = (k: keyof Employee, upper = false) => ({
    id: `f-${k}`, value: String(f[k] ?? ""), className: cls(k),
    onChange: (e: { target: { value: string } }) => set(k, (upper ? e.target.value.toUpperCase() : e.target.value) as never),
  });

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (f.name.trim().length < 3) e.name = "Enter the full name";
    if (!validPhone(f.phone)) e.phone = "Enter a valid 10-digit Indian mobile";
    if (f.altPhone && !validPhone(f.altPhone)) e.altPhone = "Enter a valid mobile";
    if (f.emergencyPhone && !validPhone(f.emergencyPhone)) e.emergencyPhone = "Enter a valid mobile";
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email";
    if (f.dob && (new Date(f.dob) > new Date(Date.now() - 18 * 31557600000))) e.dob = "Employee must be at least 18";
    if (!f.role.trim()) e.role = "Enter a designation";
    if (!(f.gross > 0)) e.gross = "Enter monthly gross";
    if (!(f.basic > 0) || f.basic > f.gross) e.basic = "Basic must be between 1 and gross";
    if (f.aadhaar && !isMasked(f.aadhaar) && !validAadhaar(f.aadhaar)) e.aadhaar = "Not a valid Aadhaar number — check for typos";
    if (f.pan && !validPAN(f.pan)) e.pan = "PAN format is ABCDE1234F";
    if (f.uan && !/^\d{12}$/.test(f.uan)) e.uan = "UAN is 12 digits";
    if (f.esic && !/^\d{10}$/.test(f.esic)) e.esic = "ESIC IP number is 10 digits";
    if (f.ifsc && !validIFSC(f.ifsc)) e.ifsc = "IFSC format is ABCD0123456";
    if (f.accountNo && !isMasked(f.accountNo) && !/^\d{9,18}$/.test(f.accountNo)) e.accountNo = "Account number is 9–18 digits";
    if (f.pvDate && f.pvExpiry && f.pvExpiry < f.pvDate) e.pvExpiry = "Must be after the issue date";
    setErr(e);
    const first = Object.keys(e)[0];
    if (first) { setTab(FIELD_SECTION[first] ?? "Basic"); return; }
    onSave({ ...f, name: f.name.trim(), role: f.role.trim(), accountHolder: f.accountHolder || f.name.trim() });
  };
  const errIn = (s: Section) => Object.keys(err).some((k) => (FIELD_SECTION[k] ?? "Basic") === s);
  const p = payslip(f);

  return (
    <Modal open onClose={onClose} title={isNew ? `Add employee · ${f.id}` : `Edit ${initial.name}`} wide>
      <form onSubmit={submit} noValidate>
        <div role="tablist" className="sticky top-[65px] z-10 flex gap-1 overflow-x-auto border-b border-ink/[0.07] bg-white px-4">
          {SECTIONS.map((s, i) => (
            <button key={s} type="button" role="tab" aria-selected={tab === s} onClick={() => setTab(s)} className={`relative flex items-center gap-2 whitespace-nowrap px-3 py-3 text-[14px] font-semibold ${tab === s ? "text-ink" : "text-steel hover:text-ink"}`}>
              <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${errIn(s) ? "bg-signal text-white" : tab === s ? "bg-brand text-white" : "bg-mist"}`}>{errIn(s) ? "!" : i + 1}</span>{s === "KYC" ? "KYC & police" : s}
              {tab === s && <span className="absolute inset-x-2 -bottom-px h-[3px] rounded-t bg-brand" />}
            </button>
          ))}
        </div>

        <div className="grid gap-x-5 gap-y-4 p-6 sm:grid-cols-2">
          {tab === "Basic" && <>
            <Field err={err} k="name" label="Full name (as on Aadhaar)" span><input {...txt("name")} autoComplete="off" /></Field>
            <Field err={err} k="gender" label="Gender">
              <div className="flex gap-2">{(["M", "F"] as const).map((g) => <button key={g} type="button" onClick={() => set("gender", g)} className={`min-h-[42px] flex-1 rounded-xl border text-[14px] font-semibold ${f.gender === g ? "border-brand bg-brand/[0.07] text-brand" : "border-ink/15 text-steel"}`}>{g === "M" ? "Male" : "Female"}</button>)}</div>
            </Field>
            <Field err={err} k="dob" label="Date of birth"><input {...txt("dob")} type="date" /></Field>
            <Field err={err} k="phone" label="Mobile"><input {...txt("phone")} inputMode="tel" placeholder="+91 98765 43210" /></Field>
            <Field err={err} k="altPhone" label="Alternate mobile"><input {...txt("altPhone")} inputMode="tel" /></Field>
            <Field err={err} k="email" label="Email (optional)"><input {...txt("email")} inputMode="email" /></Field>
            <Field err={err} k="status" label="Status"><select id="f-status" value={f.status} onChange={(e) => set("status", e.target.value as Status)} className={inputCls}>{["Active", "On leave", "Inactive"].map((s) => <option key={s}>{s}</option>)}</select></Field>
            {isNew && <p className="rounded-xl bg-brand/[0.06] px-4 py-3 text-[13px] text-brand sm:col-span-2">After saving you'll go straight to this employee's document vault to upload photo, Aadhaar, PAN and the rest.</p>}
          </>}

          {tab === "Personal" && <>
            <Field err={err} k="fatherName" label="Father's / husband's name"><input {...txt("fatherName")} /></Field>
            <Field err={err} k="maritalStatus" label="Marital status"><select id="f-maritalStatus" value={f.maritalStatus} onChange={(e) => set("maritalStatus", e.target.value as Employee["maritalStatus"])} className={inputCls}><option value="">Select…</option>{["Single", "Married", "Widowed", "Divorced"].map((s) => <option key={s}>{s}</option>)}</select></Field>
            <Field err={err} k="bloodGroup" label="Blood group"><select id="f-bloodGroup" value={f.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)} className={inputCls}><option value="">Select…</option>{["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((s) => <option key={s}>{s}</option>)}</select></Field>
            <Field err={err} k="education" label="Highest education"><input {...txt("education")} placeholder="e.g. 12th pass, ITI, Graduate" /></Field>
            <Field err={err} k="languages" label="Languages known" span><input {...txt("languages")} placeholder="Hindi, Marathi, English" /></Field>
            <Field err={err} k="currentAddress" label="Current address" span><textarea id="f-currentAddress" rows={2} value={f.currentAddress} onChange={(e) => set("currentAddress", e.target.value)} className={`${inputCls} py-2.5`} /></Field>
            <Field err={err} k="permanentAddress" label="Permanent address" span>
              <textarea id="f-permanentAddress" rows={2} value={f.permanentAddress} onChange={(e) => set("permanentAddress", e.target.value)} className={`${inputCls} py-2.5`} />
              <button type="button" onClick={() => set("permanentAddress", f.currentAddress)} className="mt-1.5 text-[12.5px] font-semibold text-brand hover:underline">Same as current address</button>
            </Field>
            <p className="eyebrow mt-2 sm:col-span-2">Emergency contact</p>
            <Field err={err} k="emergencyName" label="Name"><input {...txt("emergencyName")} /></Field>
            <Field err={err} k="emergencyRelation" label="Relation"><input {...txt("emergencyRelation")} placeholder="Father, spouse, brother…" /></Field>
            <Field err={err} k="emergencyPhone" label="Mobile"><input {...txt("emergencyPhone")} inputMode="tel" /></Field>
            <div />
            <p className="eyebrow mt-2 sm:col-span-2">PF / ESIC nominee</p>
            <Field err={err} k="nomineeName" label="Nominee name"><input {...txt("nomineeName")} /></Field>
            <Field err={err} k="nomineeRelation" label="Relation"><input {...txt("nomineeRelation")} /></Field>
          </>}

          {tab === "Job" && <>
            <Field err={err} k="service" label="Service"><select id="f-service" value={f.service} onChange={(e) => set("service", e.target.value as Employee["service"])} className={inputCls}>{SERVICES.map((s) => <option key={s}>{s}</option>)}</select></Field>
            <Field err={err} k="role" label="Designation"><input {...txt("role")} placeholder="e.g. Housekeeping Associate" /></Field>
            <Field err={err} k="site" label="Client site"><select id="f-site" value={f.site} onChange={(e) => set("site", e.target.value)} className={inputCls}>{SITES.map((s) => <option key={s}>{s}</option>)}</select></Field>
            <Field err={err} k="joined" label="Date of joining"><input {...txt("joined")} type="date" /></Field>
            <Field err={err} k="gross" label="Monthly gross (₹)"><input id="f-gross" type="number" min={0} value={f.gross || ""} onChange={(e) => set("gross", +e.target.value)} className={cls("gross")} /></Field>
            <Field err={err} k="basic" label="Monthly basic (₹)"><input id="f-basic" type="number" min={0} value={f.basic || ""} onChange={(e) => set("basic", +e.target.value)} className={cls("basic")} /></Field>
            <Field err={err} k="prevEmployer" label="Previous employer" span><input {...txt("prevEmployer")} /></Field>
            <Field err={err} k="notes" label="Notes" span><textarea id="f-notes" value={f.notes} onChange={(e) => set("notes", e.target.value)} rows={2} className={`${inputCls} py-2.5`} /></Field>
            <div className="rounded-xl bg-concrete p-4 text-[13.5px] sm:col-span-2">
              <p className="font-semibold text-ink">Estimated monthly payslip</p>
              <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-4">
                <span className="text-steel">PF (12%)</span><span className="tabular-nums">−{inr(p.pf)}</span>
                <span className="text-steel">ESIC (0.75%)</span><span className="tabular-nums">−{inr(p.esic)}</span>
                <span className="text-steel">Prof. tax</span><span className="tabular-nums">−{inr(p.pt)}</span>
                <span className="font-semibold text-ink">Net pay</span><span className="font-semibold tabular-nums text-go">{inr(p.net)}</span>
              </div>
            </div>
          </>}

          {tab === "KYC" && <>
            <Field err={err} k="aadhaar" label="Aadhaar number" hint={isMasked(f.aadhaar) ? "Stored encrypted — type a new number to replace it" : "12 digits — checked for typos and duplicates"}><input id="f-aadhaar" value={f.aadhaar} onFocus={(e) => isMasked(f.aadhaar) && e.target.select()} onChange={(e) => set("aadhaar", e.target.value.replace(/\D/g, "").slice(0, 12))} className={`${cls("aadhaar")} font-mono`} inputMode="numeric" autoComplete="off" /></Field>
            <Field err={err} k="pan" label="PAN" hint="ABCDE1234F"><input {...txt("pan", true)} maxLength={10} className={`${cls("pan")} font-mono uppercase`} autoComplete="off" /></Field>
            <Field err={err} k="voterId" label="Voter ID (optional)"><input {...txt("voterId", true)} className={`${cls("voterId")} font-mono uppercase`} /></Field>
            <Field err={err} k="uan" label="PF UAN" hint="12 digits"><input id="f-uan" value={f.uan} onChange={(e) => set("uan", e.target.value.replace(/\D/g, "").slice(0, 12))} className={`${cls("uan")} font-mono`} inputMode="numeric" /></Field>
            <Field err={err} k="esic" label="ESIC IP number" hint={f.gross > 21000 ? "Not applicable above ₹21,000 gross" : "10 digits"}><input id="f-esic" value={f.esic} onChange={(e) => set("esic", e.target.value.replace(/\D/g, "").slice(0, 10))} className={`${cls("esic")} font-mono`} inputMode="numeric" /></Field>
            {(f.service === "Driver" || f.dlNumber) && <>
              <Field err={err} k="dlNumber" label="Driving licence no."><input {...txt("dlNumber", true)} className={`${cls("dlNumber")} font-mono uppercase`} /></Field>
              <Field err={err} k="dlExpiry" label="Licence valid till"><input {...txt("dlExpiry")} type="date" /></Field>
            </>}
            <p className="eyebrow mt-2 sm:col-span-2">Police verification</p>
            <Field err={err} k="pvCertNo" label="Certificate / reference no."><input {...txt("pvCertNo")} /></Field>
            <Field err={err} k="pvStation" label="Police station"><input {...txt("pvStation")} placeholder="e.g. Malad Police Station" /></Field>
            <Field err={err} k="pvDate" label="Issued on"><input {...txt("pvDate")} type="date" /></Field>
            <Field err={err} k="pvExpiry" label="Valid till"><input {...txt("pvExpiry")} type="date" /></Field>
            <p className="rounded-xl bg-concrete px-4 py-3 text-[13px] text-steel sm:col-span-2">Upload the certificate in the employee's <b>Documents</b> tab and press <b>Verify</b> — that marks police verification as done.</p>
          </>}

          {tab === "Bank" && <>
            <Field err={err} k="accountHolder" label="Account holder name" span><input {...txt("accountHolder")} placeholder={f.name || "As per bank records"} /></Field>
            <Field err={err} k="bankName" label="Bank name"><input {...txt("bankName")} list="banks" /></Field>
            <datalist id="banks">{["State Bank of India", "Bank of Baroda", "HDFC Bank", "ICICI Bank", "Union Bank of India", "Punjab National Bank", "Axis Bank", "Kotak Mahindra Bank", "Bank of India", "Canara Bank"].map((b) => <option key={b} value={b} />)}</datalist>
            <Field err={err} k="ifsc" label="IFSC" hint="ABCD0123456"><input {...txt("ifsc", true)} maxLength={11} className={`${cls("ifsc")} font-mono uppercase`} /></Field>
            <Field err={err} k="accountNo" label="Account number" span hint={isMasked(f.accountNo) ? "Stored encrypted — type a new number to replace it" : undefined}><input id="f-accountNo" value={f.accountNo} onFocus={(e) => isMasked(f.accountNo) && e.target.select()} onChange={(e) => set("accountNo", e.target.value.replace(/\D/g, "").slice(0, 18))} className={`${cls("accountNo")} font-mono`} inputMode="numeric" autoComplete="off" /></Field>
          </>}
        </div>

        <div className="sticky bottom-0 flex items-center justify-between gap-2 border-t border-ink/[0.07] bg-white px-6 py-4">
          <button type="button" disabled={tab === SECTIONS[0]} onClick={() => setTab(SECTIONS[SECTIONS.indexOf(tab) - 1])} className={`${btn.ghost} disabled:opacity-40`}><Ico d={I.chevL} className="h-4 w-4" />Back</button>
          <div className="flex gap-2">
            {tab !== SECTIONS[SECTIONS.length - 1] && <button type="button" onClick={() => setTab(SECTIONS[SECTIONS.indexOf(tab) + 1])} className={btn.ghost}>Next<Ico d={I.chevR} className="h-4 w-4" /></button>}
            <button type="submit" className={btn.primary}>{isNew ? "Save employee" : "Save changes"}</button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
