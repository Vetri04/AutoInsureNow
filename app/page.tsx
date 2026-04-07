"use client";
import { useState } from "react";
import TurtleLogo from "./TurtleLogo";
import type { Quote } from "@/lib/quoteEngine";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [quotes, setQuotes] = useState<Quote[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    zip: "",
    age: "",
    vehicleYear: "",
    coverage: "full",
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setQuotes(null);
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          zip: form.zip,
          age: parseInt(form.age),
          vehicleYear: parseInt(form.vehicleYear),
          coverage: form.coverage,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Quote failed");
      setQuotes(data.quotes);
      setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bg-orb orb1" />
      <div className="bg-orb orb2" />
      <div className="bg-orb orb3" />

      <header>
        <nav>
          <a href="#" className="brand">
            <span className="turtle-logo animated"><TurtleLogo /></span>
            <span className="brand-text">AutoInsureNow</span>
          </a>
          <div className="nav-links">
            <a href="#how">How it works</a>
            <a href="#quote">Get Quote</a>
            <a href="#why">Why us</a>
          </div>
          <a href="#quote" className="btn">Get Free Quote →</a>
        </nav>
      </header>

      <section className="hero">
        <div>
          <span className="badge"><span className="dot" /> Live quotes • 50+ carriers</span>
          <h1>Your car deserves a <span className="gradient">shell of protection.</span></h1>
          <p className="sub">
            Just like a turtle&apos;s shell guards its life, AutoInsureNow guards your ride. Get real quotes from 50+ top insurers in under <strong>60 seconds</strong> — and save an average of <strong>$847/year</strong>.
          </p>
          <a href="#quote" className="btn">⚡ Compare Quotes Free</a>
        </div>
        <div className="hero-visual">
          <div className="turtle-hero"><TurtleLogo size={460} /></div>
        </div>
      </section>

      <div className="quote-section" id="quote">
        <form className="quote-card" onSubmit={submit}>
          <h2>Get your shell of protection</h2>
          <p className="sub">Free instant quotes • No spam • Takes 60 seconds</p>
          <div className="form-grid">
            <div className="form-row">
              <label>ZIP Code</label>
              <input required maxLength={5} pattern="[0-9]{5}" value={form.zip}
                onChange={(e) => setForm({ ...form, zip: e.target.value })} placeholder="90210" />
            </div>
            <div className="form-row">
              <label>Age</label>
              <input required type="number" min={16} max={100} value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })} placeholder="35" />
            </div>
            <div className="form-row">
              <label>Vehicle Year</label>
              <input required type="number" min={1980} max={2027} value={form.vehicleYear}
                onChange={(e) => setForm({ ...form, vehicleYear: e.target.value })} placeholder="2022" />
            </div>
            <div className="form-row">
              <label>Coverage</label>
              <select value={form.coverage} onChange={(e) => setForm({ ...form, coverage: e.target.value })}>
                <option value="full">Full Coverage</option>
                <option value="liability">Liability Only</option>
                <option value="minimum">State Minimum</option>
              </select>
            </div>
          </div>
          <button className="btn" style={{ marginTop: 28, width: "100%", padding: 16, fontSize: 16 }} disabled={loading}>
            {loading ? "🐢 Finding your best rates..." : "🐢 Show My Best Quotes"}
          </button>
          {error && <p style={{ color: "#dc2626", marginTop: 16 }}>⚠️ {error}</p>}
        </form>
      </div>

      {quotes && (
        <div className="results-wrap" id="results">
          <h2 style={{ fontSize: 36, fontWeight: 900, marginBottom: 8, textAlign: "center" }}>
            Your top {quotes.length} matches
          </h2>
          <p style={{ textAlign: "center", color: "var(--muted)", marginBottom: 32 }}>
            Ranked by price. Lock in your shell of protection today.
          </p>
          {quotes.map((q, i) => (
            <div key={i} className={`result-card ${q.bestDeal ? "best" : ""}`}>
              <div>
                <div className="carrier-name">
                  {q.carrier}
                  {q.bestDeal && <span className="best-tag">BEST DEAL</span>}
                </div>
                <div className="highlights">{q.highlights.join(" • ")}</div>
              </div>
              <div>
                <div style={{ fontSize: 13, color: "var(--muted)" }}>Coverage</div>
                <div style={{ fontWeight: 700 }}>{q.coverageType}</div>
                <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>
                  {"★".repeat(q.rating)}{"☆".repeat(5 - q.rating)}
                </div>
              </div>
              <div>
                <div className="price">${q.monthly}<small>/mo</small></div>
                <div style={{ fontSize: 13, color: "var(--muted)" }}>${q.annual}/year</div>
              </div>
              <a href={q.applyUrl || "#"} className="btn">Apply →</a>
            </div>
          ))}
        </div>
      )}

      <div className="stats">
        <div className="stats-inner">
          <div className="stat"><div className="num">$847</div><div className="label">Avg. yearly savings</div></div>
          <div className="stat"><div className="num">50+</div><div className="label">Top carriers</div></div>
          <div className="stat"><div className="num">60 sec</div><div className="label">To get quotes</div></div>
          <div className="stat"><div className="num">2M+</div><div className="label">Drivers protected</div></div>
        </div>
      </div>

      <footer>
        <div className="brand" style={{ justifyContent: "center", color: "white", marginBottom: 12 }}>
          <TurtleLogo size={48} />
          <span style={{ color: "white" }}>AutoInsureNow</span>
        </div>
        <p>Protection as strong as a turtle&apos;s shell. Compare. Save. Drive protected.</p>
        <p style={{ marginTop: 20, fontSize: 12, color: "#64748b" }}>© 2026 AutoInsureNow. Not an insurer — a comparison marketplace.</p>
      </footer>
    </>
  );
}
