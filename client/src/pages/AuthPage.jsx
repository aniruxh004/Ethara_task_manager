import { useEffect, useState } from "react";
import { Camera, CheckCircle2, ShieldCheck, TimerReset, XCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const heroSlides = [
  {
    title: "Image proof upload",
    text: "Members submit photo evidence directly inside the task before the deadline.",
    icon: Camera,
    visual: "image"
  },
  {
    title: "Task verification",
    text: "Admins review submitted proof and approve completed work from one dashboard.",
    icon: CheckCircle2,
    visual: "verify"
  },
  {
    title: "Rejection notes",
    text: "Rejected submissions can include admin feedback so members know what to fix.",
    icon: XCircle,
    visual: "reject"
  },
  {
    title: "Deadline tracking",
    text: "Every assignment has a timeline, keeping overdue and pending tasks visible.",
    icon: TimerReset,
    visual: "deadline"
  }
];

const AuthPage = () => {
  const { signIn } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "member" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [slide, setSlide] = useState(0);
  const activeSlide = heroSlides[slide];
  const ActiveIcon = activeSlide.icon;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlide((current) => (current + 1) % heroSlides.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, []);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signIn(mode, form);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <header className="auth-brand">
        <div className="brand-mark"><ShieldCheck size={24} /></div>
        <span>taskVisor</span>
      </header>
      <div className="auth-layout">
        <section className="auth-panel">
          <h1>Assign work, collect proof, verify delivery.</h1>
          <p className="lead">A role-based task management workspace for teams that need accountable submissions with image evidence.</p>
        </section>
        <section className="auth-card">
          <div className="tabs">
            <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Login</button>
            <button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>Register</button>
          </div>
          <form onSubmit={submit}>
            {mode === "register" && (
              <label>
                Full name
                <input name="name" value={form.name} onChange={update} required />
              </label>
            )}
            <label>
              Email
              <input name="email" type="email" value={form.email} onChange={update} required />
            </label>
            <label>
              Password
              <input name="password" type="password" value={form.password} onChange={update} minLength={6} required />
            </label>
            {mode === "register" && (
              <label>
                Role
                <select name="role" value={form.role} onChange={update}>
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
            )}
            {error && <div className="error-box">{error}</div>}
            <button className="primary-button" disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Login" : "Create account"}</button>
          </form>
        </section>
      </div>
      <section className="features-section">
        <div className="features-head">
          <h2>Features</h2>
        </div>
        <div className="hero-carousel">
          <div className={`hero-visual ${activeSlide.visual}`}>
            <div className="visual-window">
              <div className="visual-toolbar">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <div className="visual-body">
                <div className="visual-icon"><ActiveIcon size={30} /></div>
                <div className="visual-lines">
                  <strong>{activeSlide.title}</strong>
                  <span></span>
                  <span></span>
                </div>
              </div>
              <div className="visual-footer">
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
          <div className="hero-copy">
            <h2>{activeSlide.title}</h2>
            <p>{activeSlide.text}</p>
            <div className="carousel-dots">
              {heroSlides.map((item, index) => (
                <button
                  key={item.title}
                  className={index === slide ? "active" : ""}
                  aria-label={item.title}
                  onClick={() => setSlide(index)}
                  type="button"
                ></button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AuthPage;
