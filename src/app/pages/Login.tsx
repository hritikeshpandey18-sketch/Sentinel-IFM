import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useSEO } from "../hooks/useSEO";
import { Logo } from "../components/Logo";
import { SocialIcons } from "../components/Social";
import { DEMO_ADMIN, getSession, resendLogin, signIn, verifyLogin } from "../admin/store";
import teamImg from "../../assets/images/about-hero.webp";

type Mode = "website" | "admin";

export function useNoIndex() {
  useEffect(() => {
    const m = document.createElement("meta");
    m.name = "robots"; m.content = "noindex, nofollow";
    document.head.appendChild(m);
    return () => m.remove();
  }, []);
}

export function Login() {
  useSEO({
    title: "Sign in | Sentinel IFM",
    description: "Sign in to Sentinel IFM — open the website or the administration console for employee management.",
    path: "/login",
  });
  useNoIndex();
  const nav = useNavigate();
  const [mode, setMode] = useState<Mode>("admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [otp, setOtp] = useState<{ challenge: string; sentTo: string } | null>(null);

  useEffect(() => { getSession().then((s) => { if (s) nav("/admin", { replace: true }); }); }, [nav]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Enter your email and password."); return; }
    setBusy(true);
    try {
      const r = await signIn(email, password, remember);
      if ("otp" in r) { setOtp({ challenge: r.challenge, sentTo: r.sentTo }); setBusy(false); }
      else nav("/admin");
    } catch (err) { setError((err as Error).message); setBusy(false); }
  };

  return (
    <div className="grid min-h-screen bg-concrete lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-navy-950 via-ink to-navy-800 text-white lg:flex lg:flex-col">
        <div aria-hidden="true" className="grid-texture absolute inset-0 opacity-70" />
        <div aria-hidden="true" className="orb absolute -right-32 -top-32 h-[460px] w-[460px] rounded-full bg-brand/30 blur-3xl" />
        <div aria-hidden="true" className="orb absolute -bottom-40 -left-20 h-[380px] w-[380px] rounded-full bg-hivis/15 blur-3xl [animation-delay:-6s]" />
        <div className="relative flex flex-1 flex-col p-12 xl:p-16">
          <Link to="/" className="inline-flex self-start rounded-2xl bg-white/[0.06] px-5 py-4 ring-1 ring-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_40px_-20px_rgba(0,0,0,0.6)] backdrop-blur-sm transition hover:bg-white/[0.09]" aria-label="Sentinel IFM home"><Logo size={50} full tone="light" /></Link>
          <div className="rise mt-auto max-w-[520px] pt-12">
            <p className="eyebrow eyebrow-light">Sentinel workspace</p>
            <h1 className="display mt-5 text-[clamp(2.2rem,3.6vw,3.2rem)]">Run every site, every shift, from one place.</h1>
            <p className="mt-5 text-[17px] leading-relaxed text-white/70">Employees, attendance and payroll for 700+ staff — with PF, ESIC and PT worked out for you.</p>
          </div>
          <div className="relative mt-10 overflow-hidden rounded-2xl ring-1 ring-white/15" style={{ aspectRatio: 2.6 }}>
            <img src={teamImg} alt="" className="img-grade h-full w-full object-cover object-[center_80%]" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 to-transparent" />
            <div className="absolute bottom-4 left-5 flex gap-6 text-[13px]">
              {[["700+", "Staff"], ["4", "Offices"], ["25+", "Years"]].map(([v, l]) => (
                <span key={l}><b className="display block text-[1.4rem] text-hivis">{v}</b>{l}</span>
              ))}
            </div>
          </div>
          <div className="mt-8 flex items-center justify-between text-[13px] text-white/50">
            <span>© {new Date().getFullYear()} Sentinel IFM</span>
            <SocialIcons size={34} />
          </div>
        </div>
      </aside>

      {/* Sign-in panel */}
      <main className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="page-in w-full max-w-[460px]">
          <Link to="/" className="mb-8 inline-flex lg:hidden" aria-label="Sentinel IFM home"><Logo size={40} plate /></Link>
          <h2 className="display text-[2rem] text-ink">Welcome back</h2>
          <p className="mt-2 text-[15.5px] text-steel">Choose where you want to go.</p>

          {/* Two options */}
          <div role="radiogroup" aria-label="Destination" className="mt-7 grid gap-3 sm:grid-cols-2">
            {([
              { id: "website", n: "1", t: "Website", d: "Open the Sentinel IFM site", icon: "M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18M12 3a9 9 0 110 18 9 9 0 010-18z" },
              { id: "admin", n: "2", t: "Administration", d: "Employees, attendance, payroll", icon: "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4zM9 12l2 2 4-4" },
            ] as const).map((o) => {
              const on = mode === o.id;
              return (
                <button key={o.id} type="button" role="radio" aria-checked={on} onClick={() => { setMode(o.id); setError(""); }}
                  className={`group relative rounded-2xl border p-4 text-left transition-all duration-200 ${on ? "border-brand bg-white shadow-[0_0_0_3px_rgba(32,70,208,0.15),0_14px_30px_-14px_rgba(12,26,61,0.35)]" : "border-ink/10 bg-white/70 hover:-translate-y-0.5 hover:border-ink/25 hover:bg-white"}`}>
                  <span className={`absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-bold ${on ? "bg-brand text-white" : "bg-mist text-steel"}`}>{o.n}</span>
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${on ? "bg-gradient-to-br from-navy-800 to-ink text-hivis" : "bg-mist text-ink"}`}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d={o.icon} /></svg>
                  </span>
                  <span className="mt-3 block font-semibold text-ink">{o.t}</span>
                  <span className="block text-[13px] text-steel">{o.d}</span>
                </button>
              );
            })}
          </div>

          {mode === "admin" && otp ? (
            <OtpStep key="o" sentTo={otp.sentTo}
              onVerify={async (code) => { await verifyLogin(otp.challenge, code); nav("/admin"); }}
              onResend={async () => { const r = await resendLogin(otp.challenge); setOtp({ challenge: r.challenge, sentTo: r.sentTo }); }}
              onBack={() => { setOtp(null); setPassword(""); }} />
          ) : mode === "website" ? (
            <div key="w" className="page-in raised mt-6 rounded-2xl bg-white p-6 ring-1 ring-ink/[0.06]">
              <p className="text-[15px] text-steel">No sign-in needed. Explore services, industries, careers and more.</p>
              <button type="button" onClick={() => nav("/")} className="btn-shine relative mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#F8CB62] to-[#ECAA22] font-semibold text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_4px_0_#B57E0E] transition-transform hover:-translate-y-0.5 active:translate-y-[3px]">
                Open website
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4"><path d="M4 10h12M11 5l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
          ) : (
            <form key="a" onSubmit={submit} noValidate className="page-in raised mt-6 rounded-2xl bg-white p-6 ring-1 ring-ink/[0.06]">
              <label htmlFor="email" className="block text-[14px] font-semibold text-ink">Work email</label>
              <input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@sentinelifm.com"
                className="mt-2 min-h-[48px] w-full rounded-xl border border-ink/15 bg-concrete px-4 text-[16px] outline-none transition focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/15" />
              <div className="mt-4 flex items-center justify-between">
                <label htmlFor="password" className="block text-[14px] font-semibold text-ink">Password</label>
                <a href="mailto:info@sentinelifm.com?subject=Admin%20password%20reset" className="-my-2 inline-flex min-h-[40px] items-center text-[13px] font-medium text-brand hover:underline">Forgot password?</a>
              </div>
              <div className="relative mt-2">
                <input id="password" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
                  className="min-h-[48px] w-full rounded-xl border border-ink/15 bg-concrete px-4 pr-12 text-[16px] outline-none transition focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/15" />
                <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-steel hover:bg-mist">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5">{show ? <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.1A9.8 9.8 0 0112 5c5 0 9 5 9 7a11 11 0 01-2.4 3.4M6.6 6.6C4.4 8 3 10.4 3 12c0 2 4 7 9 7a9.6 9.6 0 004.4-1.1" strokeLinecap="round" /> : <><path d="M3 12c0-2 4-7 9-7s9 5 9 7-4 7-9 7-9-5-9-7z" /><circle cx="12" cy="12" r="2.5" /></>}</svg>
                </button>
              </div>
              <label className="mt-2 flex min-h-[44px] cursor-pointer items-center gap-3 text-[14px] text-steel">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-5 w-5 shrink-0 accent-[#2046D0]" />
                Keep me signed in on this device
              </label>
              {error && <p role="alert" className="mt-4 flex items-center gap-2 rounded-lg bg-signal/10 px-3 py-2.5 text-[14px] font-medium text-signal">
                <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm-.8 4h1.6v5H9.2V6zm0 6.6h1.6v1.6H9.2v-1.6z" /></svg>{error}</p>}
              <button type="submit" disabled={busy} className="mt-6 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-navy-800 to-ink font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_0_#040A20] transition-transform hover:-translate-y-0.5 active:translate-y-[3px] disabled:opacity-70">
                {busy ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : "Sign in to admin"}
              </button>
              {import.meta.env.DEV && (
                <button type="button" onClick={() => { setEmail(DEMO_ADMIN.email); setPassword(DEMO_ADMIN.password); }} className="mt-4 w-full rounded-lg border border-dashed border-ink/20 px-3 py-2 text-left text-[12.5px] text-steel hover:bg-concrete">
                  <b className="text-ink">Demo login (dev only):</b> {DEMO_ADMIN.email} / {DEMO_ADMIN.password} — click to fill
                </button>
              )}
            </form>
          )}

          <p className="mt-8 text-center text-[13px] text-steel">
            Need access? <a href="mailto:info@sentinelifm.com" className="inline-block py-2 font-semibold text-brand hover:underline">Contact your administrator</a> · <Link to="/" className="inline-block py-2 hover:text-ink">Back to site</Link>
          </p>
        </div>
      </main>
    </div>
  );
}

/** Six-box one-time code entry: auto-advance, paste the whole code, auto-submit. */
export function OtpStep({ sentTo, onVerify, onResend, onBack, title = "Check your email", note }: {
  sentTo: string; onVerify: (code: string) => Promise<void>; onResend: () => Promise<void>; onBack?: () => void; title?: string; note?: string;
}) {
  const [d, setD] = useState<string[]>(Array(6).fill(""));
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(30);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => { refs.current[0]?.focus(); }, []);
  useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait((w) => w - 1), 1000); return () => clearTimeout(t); }, [wait]);

  const submit = async (code: string) => {
    if (code.length !== 6) { setErr("Enter all 6 digits."); return; }
    setBusy(true); setErr("");
    try { await onVerify(code); }
    catch (e) { setErr((e as Error).message); setD(Array(6).fill("")); refs.current[0]?.focus(); }
    setBusy(false);
  };
  const put = (i: number, v: string) => {
    const digits = v.replace(/\D/g, "");
    if (digits.length > 1) { // pasted
      const n = digits.slice(0, 6).split(""); const next = [...Array(6)].map((_, k) => n[k] ?? "");
      setD(next); refs.current[Math.min(5, n.length)]?.focus(); if (n.length === 6) submit(n.join("")); return;
    }
    const next = [...d]; next[i] = digits; setD(next);
    if (digits && i < 5) refs.current[i + 1]?.focus();
    if (digits && next.every(Boolean)) submit(next.join(""));
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(d.join("")); }} className="page-in raised mt-6 rounded-2xl bg-white p-6 ring-1 ring-ink/[0.06]">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-6 w-6"><path d="M4 6h16v12H4zM4 7l8 6 8-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
      <h3 className="display mt-4 text-[1.35rem] text-ink">{title}</h3>
      <p className="mt-1 text-[14.5px] text-steel">{note ?? <>We sent a 6-digit code to <b className="text-ink">{sentTo}</b>. It expires in 10 minutes.</>}</p>
      <div className="mt-5 flex justify-between gap-2" role="group" aria-label="One-time code">
        {d.map((v, i) => (
          <input key={i} ref={(el) => { refs.current[i] = el; }} value={v} inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} aria-label={`Digit ${i + 1}`}
            onChange={(e) => put(i, e.target.value)} onKeyDown={(e) => { if (e.key === "Backspace" && !v && i > 0) refs.current[i - 1]?.focus(); }}
            onPaste={(e) => { e.preventDefault(); put(i, e.clipboardData.getData("text")); }}
            maxLength={6} className={`h-14 w-full min-w-0 rounded-xl border bg-concrete text-center font-mono text-[1.5rem] font-bold text-ink outline-none transition focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/15 ${err ? "border-signal" : "border-ink/15"}`} />
        ))}
      </div>
      {err && <p role="alert" className="mt-3 text-[14px] font-medium text-signal">{err}</p>}
      <button type="submit" disabled={busy} className="mt-5 flex min-h-[50px] w-full items-center justify-center rounded-xl bg-gradient-to-b from-navy-800 to-ink font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_0_#040A20] transition-transform hover:-translate-y-0.5 disabled:opacity-70">
        {busy ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : "Verify code"}
      </button>
      <div className="mt-4 flex items-center justify-between text-[13.5px]">
        {onBack ? <button type="button" onClick={onBack} className="font-medium text-steel hover:text-ink">← Back</button> : <span />}
        <button type="button" disabled={wait > 0} onClick={async () => { setErr(""); try { await onResend(); setWait(30); } catch (e) { setErr((e as Error).message); } }} className="font-semibold text-brand disabled:text-steel/60">
          {wait > 0 ? `Resend code in ${wait}s` : "Resend code"}
        </button>
      </div>
    </form>
  );
}
