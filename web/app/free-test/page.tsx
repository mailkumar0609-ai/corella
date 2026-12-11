"use client";
import Link from "next/link";
import { useState } from "react";
import { Mark } from "@/components/Icons";
import { API } from "@/lib/api";

type Form = { name: string; email: string; company: string; phone: string; agent_kind: string;
  agent_link: string; languages: string; notes: string; website: string };
const EMPTY: Form = { name: "", email: "", company: "", phone: "", agent_kind: "chat", agent_link: "", languages: "", notes: "", website: "" };

export default function FreeTest() {
  const [f, setF] = useState<Form>(EMPTY);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF({ ...f, [k]: e.target.value });

  // If the API can't take the request, hand the same details to the visitor's email app so no request is lost.
  function emailInstead() {
    const lines = [`Name: ${f.name}`, `Email: ${f.email}`, `Company: ${f.company}`, `Phone: ${f.phone}`, `Agent: ${f.agent_kind}`,
      `Reach it at: ${f.agent_link}`, `Languages: ${f.languages}`, `What it does: ${f.notes}`];
    window.location.href = `mailto:hello@corella.live?subject=${encodeURIComponent("Free test request: " + f.company)}&body=${encodeURIComponent(lines.join("\n"))}`;
    setState("idle");
    setError("We opened your email app with your details filled in. Press send there to finish.");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending"); setError("");
    const body = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim() || null]));
    try {
      const r = await fetch(`${API}/v1/public/leads`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (r.status === 404 || r.status >= 500) { emailInstead(); return; }
      if (!r.ok) {
        const d = await r.json().catch(() => ({}));
        throw new Error(r.status === 422 ? "Check your email address and that name and company are filled in." : d.detail || "Couldn't send. Try again.");
      }
      setState("sent");
    } catch (err) {
      if (err instanceof TypeError) { emailInstead(); return; }
      setError(err instanceof Error ? err.message : "Couldn't send. Try again.");
      setState("idle");
    }
  }

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "0 16px 60px" }}>
      <header className="spread" style={{ padding: "20px 0" }}>
        <Link href="/" className="brand" style={{ margin: 0 }}><Mark />Corella</Link>
        <Link href="/login" className="btn">Sign in</Link>
      </header>

      <h1 style={{ fontSize: "clamp(32px, 6vw, 46px)", margin: "18px 0 10px" }}>Get your AI agent tested, free</h1>
      <p className="muted" style={{ fontSize: 17, marginBottom: 26 }}>
        Tell us about your chat or voice agent. We&apos;ll run simulated Indian customers against it, in the languages your customers speak,
        and send you a report of where it fails and how to fix it. You&apos;ll hear from us within two working days.
      </p>

      {state === "sent" ? (
        <div className="card" style={{ padding: 28 }}>
          <h2 style={{ marginTop: 0 }}>Request received</h2>
          <p>Thanks, {f.name.split(" ")[0]}. We&apos;ll email <b>{f.email}</b> within two working days to set up the test.</p>
          <Link href="/" className="btn">Back to home</Link>
        </div>
      ) : (
        <form className="card" style={{ padding: 28, display: "grid", gap: 4 }} onSubmit={submit}>
          <div className="grid2" style={{ display: "grid", columnGap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
            <div><label htmlFor="name">Your name</label><input id="name" required minLength={2} autoComplete="name" value={f.name} onChange={set("name")} /></div>
            <div><label htmlFor="email">Work email</label><input id="email" type="email" required autoComplete="email" value={f.email} onChange={set("email")} /></div>
            <div><label htmlFor="company">Company</label><input id="company" required minLength={2} autoComplete="organization" value={f.company} onChange={set("company")} /></div>
            <div><label htmlFor="phone">Phone (optional)</label><input id="phone" type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} /></div>
          </div>
          <div>
            <label htmlFor="kind">What kind of agent?</label>
            <select id="kind" value={f.agent_kind} onChange={set("agent_kind")}>
              <option value="chat">Chat (website, WhatsApp, app)</option>
              <option value="voice">Voice (phone calls)</option>
              <option value="both">Both</option>
            </select>
          </div>
          <div><label htmlFor="link">Where can we reach it? (optional)</label>
            <input id="link" placeholder="Website, WhatsApp number, phone number or API endpoint" value={f.agent_link} onChange={set("agent_link")} /></div>
          <div><label htmlFor="langs">Languages your customers use (optional)</label>
            <input id="langs" placeholder="For example: Hindi, Hinglish, Tamil" value={f.languages} onChange={set("languages")} /></div>
          <div><label htmlFor="notes">What does the agent do? (optional)</label>
            <textarea id="notes" rows={3} placeholder="For example: EMI reminders and payment collection for a lending app" value={f.notes} onChange={set("notes")} /></div>
          <input aria-hidden="true" tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")}
            style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }} name="website" />
          {error && <div className="alert">{error}</div>}
          <div className="row" style={{ gap: 14, flexWrap: "wrap" }}>
            <button className="btn primary lg" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Request a free test"}</button>
            <span className="muted" style={{ fontSize: 14 }}>We only use these details to contact you about this test. <Link href="/privacy">Privacy</Link></span>
          </div>
        </form>
      )}
    </main>
  );
}
