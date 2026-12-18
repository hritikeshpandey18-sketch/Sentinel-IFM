import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useSEO } from "../hooks/useSEO";
import { Logo } from "../components/Logo";
import { useNoIndex } from "./Login";
import { SERVICES, SITES, api, daysPresent, docProgress, docState, DOCS, getSession, inr, mb, monthISO, payslip, signOut, todayISO, useAdminData, type AdminData, type Session } from "../admin/store";
import { fmtSize } from "../admin/files";
import { Avatar, BarList, Card, I, Ico, Modal, Stat, StatusBadge, Toast, btn, inputCls } from "../admin/ui";
import { Employees } from "../admin/Employees";
import { Attendance, Payroll } from "../admin/Ops";
import { Review } from "../admin/Review";
import { OtpStep } from "./Login";

const TABS = [
  { id: "dashboard", label: "Dashboard", icon: I.dash },
  { id: "employees", label: "Employees", icon: I.users },
  { id: "review", label: "Verification", icon: I.shield },
  { id: "attendance", label: "Attendance", icon: I.cal },
  { id: "payroll", label: "Payroll", icon: I.rupee },
] as const;
type Tab = (typeof TABS)[number]["id"];

export function Admin() {
  useSEO({
    title: "Administration | Sentinel IFM",
    description: "Sentinel IFM administration console: employee management, attendance and payroll.",
    path: "/admin",
  });
  useNoIndex();
  const nav = useNavigate();
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => { getSession().then((s) => { if (!s) nav("/login", { replace: true }); else setSession(s); }); }, [nav]);
  if (!session) {
    return <div className="flex min-h-screen items-center justify-center bg-[#F2F4FA]"><span className="h-8 w-8 animate-spin rounded-full border-2 border-ink/15 border-t-brand" aria-label="Loading" /></div>;
  }
  return <Console session={session} setSession={setSession} />;
}

function Console({ session, setSession }: { session: Session; setSession: (s: Session) => void }) {
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const [msg, setMsg] = useState("");
  const toast = useCallback((m: string) => setMsg(m), []);
  const clear = useCallback(() => setMsg(""), []);
  const data = useAdminData(toast);
  const [menu, setMenu] = useState(false);
  const [reset, setReset] = useState(false);
  const [settings, setSettings] = useState(session.mustChange);
  const tab = (TABS.some((t) => t.id === params.get("tab")) ? params.get("tab") : "dashboard") as Tab;
  const go = (t: Tab, extra: Record<string, string> = {}) => { setParams(t === "dashboard" ? {} : { tab: t, ...extra }); setMenu(false); window.scrollTo(0, 0); };
  const logout = async () => { await signOut(); nav("/login"); };
  const pending = data.employees.reduce((n, e) => n + DOCS.filter((d) => docState(e, d.type) === "uploaded").length, 0);

  const Sidebar = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <Link to="/" className="mx-3 mt-5 flex items-center justify-center rounded-2xl bg-white/[0.06] px-3 py-3.5 ring-1 ring-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition hover:bg-white/[0.09]" aria-label="Sentinel IFM website"><Logo size={44} plate tone="light" globe={false} /></Link>
      <p className="mx-6 mt-8 text-[11px] font-bold uppercase tracking-[0.16em] text-white/40">Workspace</p>
      <ul className="mt-3 space-y-1 px-3">
        {TABS.map((t) => (
          <li key={t.id}>
            <button type="button" onClick={() => go(t.id)} aria-current={tab === t.id ? "page" : undefined}
              className={`group relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14.5px] font-medium transition-all ${tab === t.id ? "bg-white/[0.1] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]" : "text-white/60 hover:bg-white/[0.05] hover:text-white"}`}>
              {tab === t.id && <span className="absolute -left-3 top-2 bottom-2 w-1 rounded-r bg-hivis" />}
              <Ico d={t.icon} className={`h-[18px] w-[18px] ${tab === t.id ? "text-hivis" : ""}`} />{t.label}
              {t.id === "employees" && <span className="ml-auto rounded-full bg-white/10 px-2 text-[11.5px] tabular-nums">{data.employees.length}</span>}
              {t.id === "review" && pending > 0 && <span className="ml-auto rounded-full bg-hivis px-2 text-[11.5px] font-bold tabular-nums text-ink">{pending}</span>}
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-auto space-y-1 px-3 pb-5">
        {data.storage && (
          <div className="mx-1 mb-3 rounded-xl bg-white/[0.05] p-3 text-[12px] text-white/60">
            <p className="flex items-center gap-1.5 font-semibold text-white/80"><Ico d="M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" className="h-4 w-4 text-hivis" />Database</p>
            <p className="mt-1">{data.storage.employees} employees · {data.storage.files} files · {mb(data.storage.dbBytes)}</p>
          </div>
        )}
        <a href="/api/admin/export/all.zip" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] text-white/60 hover:bg-white/[0.05] hover:text-white"><Ico d={I.dl} className="h-[18px] w-[18px]" />Full backup (ZIP)</a>
        <button type="button" onClick={() => setSettings(true)} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] text-white/60 hover:bg-white/[0.05] hover:text-white"><Ico d="M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" className="h-[18px] w-[18px]" />Settings & security</button>
        <Link to="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] text-white/60 hover:bg-white/[0.05] hover:text-white"><Ico d={I.globe} className="h-[18px] w-[18px]" />View website</Link>
        <div className="mt-3 flex items-center gap-3 rounded-xl bg-white/[0.06] p-3">
          <Avatar name={session.name} size={36} />
          <div className="min-w-0 flex-1"><p className="truncate text-[14px] font-semibold text-white">{session.name}</p><p className="text-[12px] text-white/50">{session.role} · Admin</p></div>
          <button type="button" onClick={logout} aria-label="Sign out" title="Sign out" className="flex h-8 w-8 items-center justify-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white"><Ico d={I.logout} className="h-4 w-4" /></button>
        </div>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F2F4FA]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[256px] bg-gradient-to-b from-navy-950 via-ink to-navy-950 lg:block">
        <div aria-hidden="true" className="grid-texture absolute inset-0 opacity-40" />
        <div className="relative h-full">{Sidebar}</div>
      </aside>
      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-950/50" onClick={() => setMenu(false)} />
          <aside className="relative h-full w-[272px] bg-gradient-to-b from-navy-950 via-ink to-navy-950" style={{ animation: "slide-in-l 250ms ease-out" }}>{Sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-[256px]">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-ink/[0.07] bg-white/85 px-4 backdrop-blur-md sm:px-8">
          <button type="button" onClick={() => setMenu(true)} aria-label="Open menu" className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-concrete lg:hidden"><Ico d={I.menu} /></button>
          <p className="text-[14px] text-steel"><span className="hidden sm:inline">Admin / </span><b className="font-semibold text-ink">{TABS.find((t) => t.id === tab)?.label}</b></p>
          <span className="ml-3 hidden items-center gap-1.5 rounded-full bg-go/10 px-2.5 py-0.5 text-[11.5px] font-bold uppercase tracking-[0.08em] text-go md:inline-flex"><span className="h-1.5 w-1.5 rounded-full bg-go" />Encrypted database</span>
          <button type="button" onClick={() => setSettings(true)} className={`hidden items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-bold uppercase tracking-[0.08em] lg:inline-flex ${session.twoFactor ? "bg-brand/10 text-brand" : "bg-hivis/20 text-[#8A5A00]"}`}>
            <Ico d={I.shield} className="h-3.5 w-3.5" />{session.twoFactor ? "Two-step login on" : "Two-step login off"}
          </button>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={() => go("employees")} className={`${btn.gold} hidden sm:inline-flex`}><Ico d={I.plus} className="h-4 w-4" />New employee</button>
            <button type="button" onClick={logout} className={`${btn.ghost} !px-3`} aria-label="Sign out"><Ico d={I.logout} className="h-4 w-4" /><span className="hidden md:inline">Sign out</span></button>
          </div>
        </header>

        {session.mustChange && (
          <div className="flex flex-wrap items-center gap-3 border-b border-hivis/40 bg-hivis/15 px-4 py-3 text-[14px] sm:px-8">
            <Ico d={I.alert} className="h-5 w-5 text-[#8A5A00]" />
            <span className="flex-1 text-ink"><b>You're using the default password.</b> Change it before adding real employee data.</span>
            <button type="button" onClick={() => setSettings(true)} className={`${btn.primary} !min-h-[36px]`}>Change password</button>
          </div>
        )}

        <main className="mx-auto max-w-[1360px] px-4 py-8 sm:px-8">
          {data.loadError ? (
            <Card className="mx-auto max-w-lg p-8 text-center">
              <Ico d={I.alert} className="mx-auto h-10 w-10 text-signal" />
              <p className="mt-3 font-semibold text-ink">{data.loadError}</p>
              <button type="button" onClick={data.refresh} className={`${btn.primary} mt-5`}>Try again</button>
            </Card>
          ) : !data.ready ? (
            <div className="flex justify-center py-24"><span className="h-8 w-8 animate-spin rounded-full border-2 border-ink/15 border-t-brand" aria-label="Loading" /></div>
          ) : data.employees.length === 0 && tab !== "employees" ? (
            <Welcome name={session.name} onAdd={() => go("employees")} onSample={async () => { try { await data.loadSample(true); toast("28 sample employees loaded"); } catch (e) { toast((e as Error).message); } }} />
          ) : <>
            {tab === "dashboard" && <Dashboard data={data} name={session.name} go={go} />}
            {tab === "employees" && <Employees data={data} toast={toast} admin={session.name} />}
            {tab === "review" && <Review data={data} toast={toast} />}
            {tab === "attendance" && <Attendance data={data} toast={toast} />}
            {tab === "payroll" && <Payroll data={data} toast={toast} />}
          </>}
        </main>
      </div>

      <Settings open={settings} onClose={() => setSettings(false)} data={data} session={session} toast={toast}
        onPasswordChanged={() => setSession({ ...session, mustChange: false })} onReset={() => setReset(true)} />
      <Modal open={reset} onClose={() => setReset(false)} title="Replace everything with sample data?">
        <div className="p-6">
          <p className="text-[15px] text-steel">This <b>permanently deletes every employee, document, attendance and payroll record</b> in the database and loads 28 fictional sample employees. Download a full backup first if you need anything.</p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => setReset(false)} className={btn.ghost}>Cancel</button>
            <button type="button" onClick={async () => { setReset(false); try { await data.loadSample(true); toast("Sample data loaded"); } catch (e) { toast((e as Error).message); } }} className={btn.danger}>Delete all & load sample</button>
          </div>
        </div>
      </Modal>
      <Toast msg={msg} onDone={clear} />
    </div>
  );
}

function Welcome({ name, onAdd, onSample }: { name: string; onAdd: () => void; onSample: () => void }) {
  return (
    <div className="page-in mx-auto max-w-2xl py-10 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-navy-800 to-ink text-hivis shadow-lg"><Ico d={I.users} className="h-8 w-8" /></span>
      <h1 className="display mt-6 text-[2rem] text-ink">Welcome, {name.split(" ")[0]}.</h1>
      <p className="mt-3 text-[16px] text-steel">Your employee database is empty. Add your first employee — with photo, Aadhaar, PAN, address proof and police verification — or load sample data to explore.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={onAdd} className={btn.gold}><Ico d={I.plus} className="h-4 w-4" />Add first employee</button>
        <button type="button" onClick={onSample} className={btn.ghost}>Load 28 sample employees</button>
      </div>
    </div>
  );
}

function Settings({ open, onClose, data, session, toast, onPasswordChanged, onReset }: {
  open: boolean; onClose: () => void; data: AdminData; session: Session; toast: (m: string) => void; onPasswordChanged: () => void; onReset: () => void;
}) {
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const L = data.limits, S = data.storage;
  const strong = next.length >= 10 && /[A-Z]/.test(next) && /[a-z]/.test(next) && /\d/.test(next);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr("");
    if (!strong) { setErr("Use at least 10 characters with upper case, lower case and a number."); return; }
    if (next !== again) { setErr("The new passwords don't match."); return; }
    setBusy(true);
    try { await api("/password", { method: "POST", json: { current: cur, next } }); toast("Password changed"); onPasswordChanged(); setCur(""); setNext(""); setAgain(""); }
    catch (x) { setErr((x as Error).message); }
    setBusy(false);
  };
  return (
    <Modal open={open} onClose={onClose} title="Settings & security" wide>
      <EmailSecurity toast={toast} />
      <div className="grid gap-6 border-t border-ink/[0.07] p-6 md:grid-cols-2">
        <form onSubmit={submit} noValidate>
          <h3 className="font-semibold text-ink">Change password</h3>
          <p className="text-[13px] text-steel">Signed in as {session.email}</p>
          {[["Current password", cur, setCur, "current-password"], ["New password", next, setNext, "new-password"], ["Repeat new password", again, setAgain, "new-password"]].map(([label, v, set, ac]) => (
            <label key={label as string} className="mt-3 block text-[13px] font-semibold text-ink">{label as string}
              <input type="password" autoComplete={ac as string} value={v as string} onChange={(e) => (set as (s: string) => void)(e.target.value)} className={`${inputCls} mt-1`} />
            </label>
          ))}
          <p className={`mt-2 text-[12.5px] ${strong ? "text-go" : "text-steel"}`}>{strong ? "✓ Strong password" : "10+ characters, upper & lower case, a number"}</p>
          {err && <p role="alert" className="mt-2 text-[13px] font-medium text-signal">{err}</p>}
          <button type="submit" disabled={busy} className={`${btn.primary} mt-4 w-full disabled:opacity-60`}>{busy ? "Saving…" : "Update password"}</button>
        </form>
        <div className="space-y-5">
          {S && (
            <div className="rounded-xl bg-concrete p-4 text-[13.5px]">
              <h3 className="font-semibold text-ink">Database</h3>
              <dl className="mt-2 space-y-1">
                <div className="flex justify-between"><dt className="text-steel">Employees</dt><dd className="font-semibold text-ink">{S.employees}</dd></div>
                <div className="flex justify-between"><dt className="text-steel">Document files</dt><dd className="font-semibold text-ink">{S.files} · {fmtSize(S.fileBytes)}</dd></div>
                <div className="flex justify-between"><dt className="text-steel">Database size</dt><dd className="font-semibold text-ink">{fmtSize(S.dbBytes)}</dd></div>
              </dl>
              <p className="mt-2 break-all font-mono text-[11.5px] text-steel">{S.dbPath}</p>
            </div>
          )}
          {L && (
            <div className="rounded-xl bg-concrete p-4 text-[13.5px]">
              <h3 className="font-semibold text-ink">Upload limits</h3>
              <ul className="mt-2 space-y-1 text-steel">
                <li>Images (JPG, PNG, WEBP): max <b className="text-ink">{fmtSize(L.imageMaxBytes)}</b>, auto-resized to {L.imageMaxPx}px</li>
                <li>PDF: max <b className="text-ink">{fmtSize(L.pdfMaxBytes)}</b></li>
                <li>Up to <b className="text-ink">{L.filesPerDoc}</b> files per document</li>
                <li>Up to <b className="text-ink">{fmtSize(L.employeeMaxBytes)}</b> per employee</li>
                <li>File type is checked from its contents, duplicates are blocked</li>
              </ul>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <a href="/api/admin/export/all.zip" className={btn.ghost}><Ico d={I.dl} className="h-4 w-4" />Download full backup</a>
            <button type="button" onClick={() => { onClose(); onReset(); }} className="inline-flex min-h-[42px] items-center rounded-xl px-3 text-[14px] font-semibold text-signal hover:bg-signal/[0.06]">Load sample data…</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function Dashboard({ data, name, go }: { data: AdminData; name: string; go: (t: Tab, extra?: Record<string, string>) => void }) {
  const { employees, attendance, paid } = data;
  const active = employees.filter((e) => e.status === "Active");
  const onRoll = employees.filter((e) => e.status !== "Inactive");
  const today = attendance[todayISO()] ?? {};
  const presentToday = onRoll.filter((e) => today[e.id] === "P" || today[e.id] === "H").length;
  const markedToday = onRoll.filter((e) => today[e.id]).length;
  const month = monthISO();
  const gross = onRoll.reduce((a, e) => a + e.gross, 0);
  const paidN = (paid[month] ?? []).length;

  const byService = SERVICES.map((s) => ({ label: s, value: onRoll.filter((e) => e.service === s).length })).filter((d) => d.value).sort((a, b) => b.value - a.value);
  const bySite = SITES.map((s) => ({ label: s, value: onRoll.filter((e) => e.site === s).length })).filter((d) => d.value).sort((a, b) => b.value - a.value);

  // last 7 marked days attendance rate
  const days = Object.keys(attendance).sort().slice(-7);
  const trend = days.map((d) => {
    const day = attendance[d];
    const n = onRoll.length || 1;
    const p = onRoll.reduce((a, e) => a + (day[e.id] === "P" ? 1 : day[e.id] === "H" ? 0.5 : 0), 0);
    return { d, v: Math.round((p / n) * 100) };
  });

  const gaps = [
    { t: "Aadhaar number missing", n: onRoll.filter((e) => !e.aadhaar).length },
    { t: "PAN missing", n: onRoll.filter((e) => !e.pan).length },
    { t: "PF UAN missing", n: onRoll.filter((e) => !e.uan).length },
    { t: "ESIC number missing", n: onRoll.filter((e) => e.gross <= 21000 && !e.esic).length },
    { t: "Police verification pending", n: onRoll.filter((e) => !e.policeVerified).length },
    { t: "Bank details missing", n: onRoll.filter((e) => !e.accountNo || !e.ifsc).length },
    { t: "Documents expired / expiring", n: onRoll.filter((e) => DOCS.some((d) => ["expired", "expiring"].includes(docState(e, d.type)))).length },
  ].filter((g) => g.n > 0);
  const alerts = gaps;
  const worst = [...onRoll].map((e) => ({ e, p: docProgress(e) })).filter((x) => x.p.done < x.p.total).sort((a, b) => a.p.done / a.p.total - b.p.done / b.p.total).slice(0, 4);
  const docsDone = onRoll.filter((e) => { const p = docProgress(e); return p.done === p.total; }).length;
  const recent = [...employees].sort((a, b) => b.joined.localeCompare(a.joined)).slice(0, 5);
  const hour = new Date().getHours();
  const due = new Date(); due.setMonth(due.getMonth() + 1, 7);
  const daysToPay = Math.ceil((due.getTime() - Date.now()) / 864e5);

  return (
    <div className="page-in">
      {/* Greeting banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-ink to-navy-800 p-7 text-white shadow-[0_24px_50px_-24px_rgba(12,26,61,0.7)] sm:p-9">
        <div aria-hidden="true" className="grid-texture absolute inset-0 opacity-60" />
        <div aria-hidden="true" className="orb absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand/40 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[14px] text-white/60">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
            <h1 className="display mt-1 text-[clamp(1.7rem,3vw,2.4rem)]">Good {hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}, {name.split(" ")[0]}.</h1>
            <p className="mt-2 text-[15px] text-white/70">{markedToday < onRoll.length ? `${onRoll.length - markedToday} staff still to be marked today.` : "Today's attendance is complete."} Salaries due in {daysToPay} days.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => go("attendance")} className={btn.gold}><Ico d={I.cal} className="h-4 w-4" />Mark attendance</button>
            <button type="button" onClick={() => go("payroll")} className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/25 bg-white/[0.07] px-4 text-[14px] font-semibold text-white backdrop-blur hover:bg-white/[0.12]"><Ico d={I.rupee} className="h-4 w-4" />Run payroll</button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Total employees" value={employees.length} icon={I.users} tone="ink" sub={`${active.length} active · ${employees.filter((e) => e.status === "On leave").length} on leave`} />
        <Stat label="Present today" value={markedToday ? `${presentToday}/${onRoll.length}` : "—"} icon={I.check} tone="go" sub={markedToday ? `${Math.round((presentToday / onRoll.length) * 100)}% attendance` : "Not marked yet"} />
        <Stat label="Monthly gross payroll" value={inr(gross)} icon={I.rupee} tone="brand" sub={`${paidN}/${onRoll.length} paid this month`} />
        <Stat label="Document files complete" value={`${docsDone}/${onRoll.length}`} icon={I.shield} tone="gold" sub={docsDone < onRoll.length ? `${onRoll.length - docsDone} employees need documents` : "All files complete"} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="p-6 xl:col-span-2">
          <div className="flex items-center justify-between">
            <div><h2 className="font-semibold text-ink">Attendance rate</h2><p className="text-[13px] text-steel">Last {trend.length} working days · % of staff on roll</p></div>
            <button type="button" onClick={() => go("attendance")} className="text-[13.5px] font-semibold text-brand hover:underline">Open</button>
          </div>
          <Trend data={trend} />
        </Card>
        <Card className="p-6">
          <h2 className="font-semibold text-ink">Headcount by service</h2>
          <p className="mb-5 text-[13px] text-steel">Staff on roll</p>
          <BarList data={byService} title="Headcount by service" unit=" staff" />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="p-6">
          <h2 className="font-semibold text-ink">Headcount by site</h2>
          <p className="mb-5 text-[13px] text-steel">Where your people are deployed</p>
          <BarList data={bySite} title="Headcount by site" unit=" staff" />
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between"><h2 className="font-semibold text-ink">KYC & compliance</h2><span className="rounded-full bg-signal/10 px-2 py-0.5 text-[12px] font-bold text-signal">{alerts.length}</span></div>
          <ul className="mt-4 space-y-2">
            {alerts.map((g) => (
              <li key={g.t} className="flex items-center gap-3 rounded-xl bg-concrete px-3 py-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-signal/10 text-signal"><Ico d={I.alert} className="h-4 w-4" /></span>
                <span className="flex-1 text-[13.5px] font-medium text-ink">{g.t}</span>
                <span className="font-semibold tabular-nums text-signal">{g.n}</span>
              </li>
            ))}
            {alerts.length === 0 && <li className="py-8 text-center text-[14px] text-go">All employee records are complete.</li>}
          </ul>
          {worst.length > 0 && <>
            <p className="mt-5 text-[12px] font-bold uppercase tracking-[0.08em] text-steel">Fewest documents</p>
            <ul className="mt-2 space-y-1">
              {worst.map(({ e, p }) => (
                <li key={e.id}><button type="button" onClick={() => go("employees", { id: e.id, view: "Documents" })} className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-concrete">
                  <Avatar name={e.name} size={28} /><span className="flex-1 truncate text-[13.5px] font-medium text-ink">{e.name}</span><span className="text-[12.5px] tabular-nums text-steel">{p.done}/{p.total}</span>
                </button></li>
              ))}
            </ul>
          </>}
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between"><h2 className="font-semibold text-ink">Recent joiners</h2><button type="button" onClick={() => go("employees")} className="text-[13.5px] font-semibold text-brand hover:underline">View all</button></div>
          <ul className="mt-4 space-y-3">
            {recent.map((e) => (
              <li key={e.id} className="flex cursor-pointer items-center gap-3 rounded-lg hover:bg-concrete" onClick={() => go("employees", { id: e.id })}>
                <Avatar name={e.name} />
                <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-semibold text-ink">{e.name}</span><span className="text-[12.5px] text-steel">{e.role} · {new Date(e.joined).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span></span>
                <StatusBadge s={e.status} />
              </li>
            ))}
          </ul>
          <div className="mt-5 rounded-xl bg-concrete p-4 text-[13px]">
            <p className="text-steel">This month's estimated net payout</p>
            <p className="display text-[1.4rem] text-ink">{inr(onRoll.reduce((a, e) => a + payslip(e, daysPresent(attendance, e.id, month) || undefined).net, 0))}</p>
          </div>
        </Card>
      </div>
    </div>
  );
}

/** Single-series column chart with hover tooltip. */
function Trend({ data }: { data: { d: string; v: number }[] }) {
  const [h, setH] = useState<number | null>(null);
  if (!data.length) return <p className="py-16 text-center text-steel">No attendance recorded yet.</p>;
  return (
    <figure className="mt-6">
      <div className="relative flex h-[220px] items-end gap-3 border-b border-ink/10 pl-9">
        {[100, 75, 50, 25].map((g) => (
          <span key={g} className="pointer-events-none absolute left-0 right-0 flex items-center gap-2 text-[11px] text-steel/70" style={{ bottom: `${g}%` }}>
            <span className="w-7 text-right tabular-nums">{g}%</span><span className="h-px flex-1 bg-ink/[0.06]" />
          </span>
        ))}
        {data.map((x, i) => (
          <div key={x.d} className="relative flex h-full flex-1 items-end justify-center" onMouseEnter={() => setH(i)} onMouseLeave={() => setH(null)}>
            <div className={`w-full max-w-[44px] rounded-t-[4px] transition-all duration-700 ${h === i ? "bg-navy-800" : "bg-brand"}`} style={{ height: `${x.v}%` }} />
            {h === i && <span role="tooltip" className="absolute z-10 -translate-y-2 rounded-lg bg-ink px-2.5 py-1.5 text-[12px] font-medium text-white shadow-lg" style={{ bottom: `${x.v}%` }}>{x.v}% present</span>}
          </div>
        ))}
      </div>
      <div className="flex gap-3 pl-9 pt-2">
        {data.map((x) => <span key={x.d} className="flex-1 text-center text-[11.5px] text-steel">{new Date(x.d).toLocaleDateString("en-IN", { weekday: "short", day: "numeric" })}</span>)}
      </div>
      <table className="sr-only"><caption>Attendance rate by day</caption><tbody>{data.map((x) => <tr key={x.d}><th>{x.d}</th><td>{x.v}%</td></tr>)}</tbody></table>
    </figure>
  );
}

/* ───────── Gmail sender + two-step login ───────── */
interface SecSettings { smtp: { user: string; source: string } | null; otpEmail: string; twoFactor: boolean; keyFile: string }
function EmailSecurity({ toast }: { toast: (m: string) => void }) {
  const [st, setSt] = useState<SecSettings | null>(null);
  const [gmail, setGmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [otp, setOtp] = useState<{ challenge: string; sentTo: string } | null>(null);
  const load = useCallback(() => api<SecSettings>("/settings").then(setSt).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  if (!st) return <div className="p-6 text-steel">Loading…</div>;

  const connect = async (e: FormEvent) => {
    e.preventDefault(); setErr(""); setBusy(true);
    try { await api("/settings/smtp", { method: "PUT", json: { user: gmail, pass } }); toast("Gmail connected — a test email was sent"); setPass(""); await load(); }
    catch (x) { setErr((x as Error).message); }
    setBusy(false);
  };
  return (
    <div className="grid gap-6 p-6 md:grid-cols-2">
      <div>
        <h3 className="flex items-center gap-2 font-semibold text-ink"><Ico d="M4 6h16v12H4zM4 7l8 6 8-6" className="h-5 w-5 text-brand" />Email for codes (Gmail)</h3>
        {st.smtp ? (
          <div className="mt-3 rounded-xl bg-go/[0.07] p-4 text-[14px]">
            <p className="font-semibold text-go">Connected</p>
            <p className="text-ink">Codes are sent from <b>{st.smtp.user}</b>{st.smtp.source === "env" ? " (set in .env)" : ""}.</p>
            {st.smtp.source !== "env" && <button type="button" onClick={async () => { await api("/settings/smtp", { method: "DELETE" }); toast("Gmail disconnected"); load(); }} className="mt-2 text-[13px] font-semibold text-signal hover:underline">Disconnect</button>}
          </div>
        ) : (
          <form onSubmit={connect} noValidate className="mt-3">
            <ol className="list-decimal space-y-1 pl-5 text-[13px] text-steel">
              <li>Use a Gmail account with <b>2-Step Verification</b> turned on.</li>
              <li>Open <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer" className="font-semibold text-brand underline">Google App Passwords</a>, create one named "Sentinel".</li>
              <li>Paste the 16-letter password below. We send a test email before saving.</li>
            </ol>
            <label className="mt-3 block text-[13px] font-semibold text-ink">Gmail address<input value={gmail} onChange={(e) => setGmail(e.target.value)} placeholder="yourname@gmail.com" className={`${inputCls} mt-1`} autoComplete="off" /></label>
            <label className="mt-3 block text-[13px] font-semibold text-ink">App password<input type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="abcd efgh ijkl mnop" className={`${inputCls} mt-1 font-mono`} autoComplete="new-password" /></label>
            {err && <p role="alert" className="mt-2 text-[13px] font-medium text-signal">{err}</p>}
            <button type="submit" disabled={busy} className={`${btn.primary} mt-3 w-full disabled:opacity-60`}>{busy ? "Testing…" : "Connect & send test email"}</button>
            <p className="mt-2 text-[12px] text-steel">The app password is stored encrypted. It only lets this app send email — it can't read your inbox.</p>
          </form>
        )}
      </div>
      <div>
        <h3 className="flex items-center gap-2 font-semibold text-ink"><Ico d={I.shield} className="h-5 w-5 text-brand" />Two-step login</h3>
        <div className={`mt-3 rounded-xl p-4 text-[14px] ${st.twoFactor ? "bg-brand/[0.07]" : "bg-hivis/15"}`}>
          <p className="font-semibold text-ink">{st.twoFactor ? "On — a 6-digit code is emailed at every sign-in" : st.smtp ? "Off" : "Off — connect Gmail first"}</p>
          <p className="mt-1 text-steel">Codes go to <b className="text-ink">{st.otpEmail}</b></p>
          {st.smtp && <button type="button" onClick={async () => { await api("/settings/twofa", { method: "PUT", json: { on: !st.twoFactor } }); toast(st.twoFactor ? "Two-step login turned off" : "Two-step login turned on"); load(); }} className={`${st.twoFactor ? btn.ghost : btn.primary} mt-3 !min-h-[38px]`}>{st.twoFactor ? "Turn off" : "Turn on"}</button>}
        </div>
        {st.smtp && (otp ? (
          <OtpStep sentTo={otp.sentTo} title="Confirm the new address"
            onVerify={async (code) => { await api("/settings/otp-email/confirm", { method: "POST", json: { challenge: otp.challenge, code } }); toast("Sign-in codes will go to the new address"); setOtp(null); setNewEmail(""); load(); }}
            onResend={async () => setOtp(await api("/settings/otp-email/start", { method: "POST", json: { email: newEmail } }))} onBack={() => setOtp(null)} />
        ) : (
          <div className="mt-4">
            <label className="block text-[13px] font-semibold text-ink">Send sign-in codes to a different email
              <div className="mt-1 flex gap-2">
                <input value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="ceo@gmail.com" className={inputCls} />
                <button type="button" onClick={async () => { try { setOtp(await api("/settings/otp-email/start", { method: "POST", json: { email: newEmail } })); } catch (x) { toast((x as Error).message); } }} className={`${btn.ghost} shrink-0`}>Send code</button>
              </div>
            </label>
          </div>
        ))}
        <p className="mt-4 rounded-lg bg-concrete p-3 text-[12px] text-steel">Encryption key: <span className="break-all font-mono">{st.keyFile}</span> — back this file up separately from the database. Without it, encrypted documents can't be opened.</p>
      </div>
    </div>
  );
}
