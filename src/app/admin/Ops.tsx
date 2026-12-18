import { useMemo, useState } from "react";
import { SITES, daysPresent, download, inr, monthISO, payslip, toCSV, todayISO, type AdminData, type Mark } from "./store";
import { Avatar, Card, I, Ico, Stat, btn, inputCls } from "./ui";

const MARKS: { m: Mark; label: string; on: string }[] = [
  { m: "P", label: "Present", on: "bg-go text-white ring-go" },
  { m: "H", label: "Half day", on: "bg-brand text-white ring-brand" },
  { m: "L", label: "Leave", on: "bg-hivis text-ink ring-hivis" },
  { m: "A", label: "Absent", on: "bg-signal text-white ring-signal" },
];

/* ───────── Attendance ───────── */
export function Attendance({ data, toast }: { data: AdminData; toast: (m: string) => void }) {
  const { employees, attendance, mark, markMany } = data;
  const [date, setDate] = useState(todayISO());
  const [site, setSite] = useState("All");
  const [q, setQ] = useState("");
  const staff = employees.filter((e) => e.status !== "Inactive" && (site === "All" || e.site === site) && (!q || e.name.toLowerCase().includes(q.toLowerCase())));
  const day = attendance[date] ?? {};
  const count = (m: Mark) => staff.filter((e) => day[e.id] === m).length;
  const unmarked = staff.filter((e) => !day[e.id]).length;
  const rate = staff.length ? Math.round(((count("P") + count("H") * 0.5) / staff.length) * 100) : 0;
  const shift = (n: number) => { const d = new Date(date); d.setDate(d.getDate() + n); setDate(d.toISOString().slice(0, 10)); };

  return (
    <div className="page-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-[1.9rem] text-ink">Attendance</h1>
          <p className="text-[14.5px] text-steel">{new Date(date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => shift(-1)} aria-label="Previous day" className={`${btn.ghost} !px-3`}><Ico d={I.chevL} className="h-4 w-4" /></button>
          <input type="date" value={date} max={todayISO()} onChange={(e) => e.target.value && setDate(e.target.value)} className={`${inputCls} !w-auto`} aria-label="Date" />
          <button type="button" onClick={() => shift(1)} disabled={date >= todayISO()} aria-label="Next day" className={`${btn.ghost} !px-3 disabled:opacity-40`}><Ico d={I.chevR} className="h-4 w-4" /></button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Stat label="Attendance rate" value={`${rate}%`} icon={I.cal} tone="ink" sub={`${staff.length} on roll`} />
        <Stat label="Present" value={count("P")} icon={I.check} tone="go" />
        <Stat label="Half day" value={count("H")} icon={I.cal} tone="brand" />
        <Stat label="On leave" value={count("L")} icon={I.cal} tone="gold" />
        <Stat label="Absent / unmarked" value={`${count("A")} / ${unmarked}`} icon={I.alert} tone="brand" />
      </div>

      <Card className="mt-6">
        <div className="flex flex-wrap items-center gap-3 border-b border-ink/[0.07] p-4">
          <label className="relative min-w-[200px] flex-1">
            <Ico d={I.search} className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search staff…" aria-label="Search staff" className={`${inputCls} pl-9`} />
          </label>
          <select value={site} onChange={(e) => setSite(e.target.value)} aria-label="Site" className={`${inputCls} !w-auto font-medium`}>
            <option value="All">All sites</option>{SITES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button type="button" onClick={() => { markMany(date, staff.filter((e) => !day[e.id]).map((e) => e.id), "P"); toast("Unmarked staff set to Present"); }} disabled={!unmarked} className={`${btn.primary} disabled:opacity-40`}>
            <Ico d={I.check} className="h-4 w-4" />Mark rest present
          </button>
        </div>
        <ul className="divide-y divide-ink/[0.06]">
          {staff.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center gap-4 px-4 py-3 transition-colors hover:bg-concrete/60">
              <Avatar name={e.name} />
              <div className="min-w-[180px] flex-1">
                <p className="font-semibold text-ink">{e.name}</p>
                <p className="text-[12.5px] text-steel">{e.role} · {e.site}</p>
              </div>
              <div role="radiogroup" aria-label={`Attendance for ${e.name}`} className="flex gap-1.5">
                {MARKS.map(({ m, label, on }) => {
                  const active = day[e.id] === m;
                  return (
                    <button key={m} type="button" role="radio" aria-checked={active} title={label} onClick={() => mark(date, e.id, active ? null : m)}
                      className={`h-9 min-w-[44px] rounded-lg px-2.5 text-[13px] font-bold ring-1 transition-all ${active ? `${on} scale-105 shadow-md` : "bg-white text-steel ring-ink/12 hover:ring-ink/30"}`}>
                      {m}<span className="sr-only"> {label}</span>
                    </button>
                  );
                })}
              </div>
            </li>
          ))}
          {staff.length === 0 && <li className="px-4 py-12 text-center text-steel">No staff for this filter.</li>}
        </ul>
        <p className="border-t border-ink/[0.07] px-4 py-3 text-[12.5px] text-steel">P = Present · H = Half day · L = Leave · A = Absent. Click again to clear.</p>
      </Card>
    </div>
  );
}

/* ───────── Payroll ───────── */
export function Payroll({ data, toast }: { data: AdminData; toast: (m: string) => void }) {
  const { employees, attendance, paid, togglePaid } = data;
  const [month, setMonth] = useState(monthISO());
  const [useAtt, setUseAtt] = useState(false);
  const paidSet = new Set(paid[month] ?? []);

  const rows = useMemo(() => employees.filter((e) => e.status !== "Inactive").map((e) => {
    const d = daysPresent(attendance, e.id, month);
    return { e, d, p: payslip(e, useAtt ? d : undefined) };
  }), [employees, attendance, month, useAtt]);
  const tot = rows.reduce((a, r) => ({ gross: a.gross + r.p.gross, net: a.net + r.p.net, pf: a.pf + r.p.pf + r.p.employerPf, esic: a.esic + r.p.esic + r.p.employerEsic, pt: a.pt + r.p.pt, ctc: a.ctc + r.p.ctc }), { gross: 0, net: 0, pf: 0, esic: 0, pt: 0, ctc: 0 });
  const paidCount = rows.filter((r) => paidSet.has(r.e.id)).length;
  const [y, m] = month.split("-").map(Number);
  const due = new Date(y, m, 7); // 7th of next month
  const label = new Date(y, m - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  const exportCsv = () => {
    download(`sentinel-payroll-${month}.csv`, toCSV(rows.map(({ e, d, p }) => ({
      ID: e.id, Name: e.name, Site: e.site, DaysPresent: d, Gross: Math.round(p.gross), PF: p.pf, ESIC: p.esic, PT: p.pt, Net: Math.round(p.net),
      EmployerPF: p.employerPf, EmployerESIC: p.employerEsic, CTC: Math.round(p.ctc), UAN: e.uan, Paid: paidSet.has(e.id) ? "Yes" : "No",
    }))));
    toast("Payroll register exported");
  };

  return (
    <div className="page-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-[1.9rem] text-ink">Payroll</h1>
          <p className="text-[14.5px] text-steel">{label} · salaries due by {due.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} aria-label="Month" className={`${inputCls} !w-auto`} />
          <button type="button" onClick={exportCsv} className={btn.ghost}><Ico d={I.dl} className="h-4 w-4" />Export register</button>
          <button type="button" onClick={() => { togglePaid(month, rows.map((r) => r.e.id), true); toast(`All ${rows.length} marked paid`); }} className={btn.gold}><Ico d={I.check} className="h-4 w-4" />Mark all paid</button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Gross payroll" value={inr(tot.gross)} icon={I.rupee} tone="ink" sub={`${rows.length} employees`} />
        <Stat label="Net to bank" value={inr(tot.net)} icon={I.rupee} tone="go" />
        <Stat label="PF + ESIC (both shares)" value={inr(tot.pf + tot.esic)} icon={I.shield} tone="brand" sub={`PT ${inr(tot.pt)}`} />
        <Stat label="Paid" value={`${paidCount}/${rows.length}`} icon={I.check} tone="gold" sub={
          <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-mist"><span className="block h-full rounded-full bg-go transition-[width] duration-700" style={{ width: `${rows.length ? (paidCount / rows.length) * 100 : 0}%` }} /></span>
        } />
      </div>

      <Card className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/[0.07] p-4">
          <label className="flex cursor-pointer items-center gap-2.5 text-[14px] font-medium text-ink">
            <span className={`relative h-6 w-11 rounded-full transition-colors ${useAtt ? "bg-brand" : "bg-ink/20"}`}>
              <input type="checkbox" checked={useAtt} onChange={(e) => setUseAtt(e.target.checked)} className="peer sr-only" />
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${useAtt ? "translate-x-[22px]" : "translate-x-0.5"}`} />
            </span>
            Pro-rate by attendance (26 working days)
          </label>
          <p className="text-[12.5px] text-steel">Estimates: PF 12% of basic (cap ₹15,000), ESIC 0.75% up to ₹21,000 gross, Maharashtra PT.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-[14px]">
            <thead className="bg-concrete text-left text-[12px] font-semibold uppercase tracking-[0.06em] text-steel">
              <tr><th className="px-4 py-3">Employee</th><th className="px-3 py-3 text-right">Days</th><th className="px-3 py-3 text-right">Gross</th><th className="px-3 py-3 text-right">PF</th><th className="px-3 py-3 text-right">ESIC</th><th className="px-3 py-3 text-right">PT</th><th className="px-3 py-3 text-right">Net pay</th><th className="px-4 py-3 text-center">Paid</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/[0.06]">
              {rows.map(({ e, d, p }) => {
                const isPaid = paidSet.has(e.id);
                return (
                  <tr key={e.id} className="hover:bg-concrete/60">
                    <td className="px-4 py-3"><div className="flex items-center gap-3"><Avatar name={e.name} size={32} /><span><span className="block font-semibold text-ink">{e.name}</span><span className="text-[12px] text-steel">{e.id} · {e.site}</span></span></div></td>
                    <td className="px-3 py-3 text-right tabular-nums text-steel">{d}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{inr(p.gross)}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-steel">{inr(p.pf)}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-steel">{p.esic ? inr(p.esic) : "—"}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-steel">{p.pt ? inr(p.pt) : "—"}</td>
                    <td className="px-3 py-3 text-right font-semibold tabular-nums text-ink">{inr(p.net)}</td>
                    <td className="px-4 py-3 text-center">
                      <button type="button" onClick={() => togglePaid(month, [e.id], !isPaid)} aria-pressed={isPaid}
                        className={`inline-flex min-w-[78px] items-center justify-center gap-1 rounded-full px-3 py-1 text-[12.5px] font-semibold ring-1 transition ${isPaid ? "bg-go/10 text-go ring-go/25" : "bg-white text-steel ring-ink/15 hover:ring-ink/30"}`}>
                        {isPaid ? <><Ico d={I.check} className="h-3.5 w-3.5" />Paid</> : "Pending"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-concrete font-semibold text-ink">
              <tr><td className="px-4 py-3">Total</td><td /><td className="px-3 py-3 text-right tabular-nums">{inr(tot.gross)}</td><td colSpan={3} /><td className="px-3 py-3 text-right tabular-nums">{inr(tot.net)}</td><td /></tr>
            </tfoot>
          </table>
        </div>
      </Card>
    </div>
  );
}
