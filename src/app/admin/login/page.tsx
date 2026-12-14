"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { role?: "admin" | "usher"; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not sign in.");
        setPending(false);
        return;
      }
      router.push(data.role === "usher" ? "/admin/check-in" : "/admin");
      router.refresh();
    } catch {
      setError("Could not sign in.");
      setPending(false);
    }
  }

  return (
    <main className="su-login">
      <form className="su-solid su-login-card" onSubmit={onSubmit}>
        <p className="su-eyebrow">Admin</p>
        <h1 className="su-hosts" style={{ fontSize: "2.4rem", marginTop: "0.4rem" }}>
          Sheriff &amp; Umu
        </h1>
        <label className="su-field" style={{ marginTop: "1.2rem" }}>
          Email
          <input
            className="su-input"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="su-field">
          Password
          <div className="su-password-wrap">
            <input
              className="su-input"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="su-password-toggle"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
            </button>
          </div>
        </label>
        {error ? <p className="su-error">{error}</p> : null}
        <button className="su-btn" type="submit" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
        <p style={{ marginTop: "1rem" }}>
          <Link className="su-link" href="/">
            Back to the invitation
          </Link>
        </p>
      </form>
    </main>
  );
}
