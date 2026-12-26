"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { Icon } from "@/components/icons";
import { CAFEWAVE_PURCHASE_URL } from "@/lib/config";
import type { OwnerCafe } from "@/lib/types";

type LoginResponse = {
  error?: string;
  code?: "missing" | "no_cafe" | "bad_password";
  cafe?: OwnerCafe;
};

export default function LoginPage() {
  const router = useRouter();
  const { refreshOwner, owner, setOwner } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPurchase, setShowPurchase] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setShowPurchase(false);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as LoginResponse;
      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        setShowPurchase(data.code === "no_cafe");
        return;
      }

      // The login endpoint returns the cafe and sets the session cookie. Use
      // that response immediately so the manage screen does not flash a
      // "owners only" message while another request is in flight.
      if (data.cafe) setOwner(data.cafe);
      else await refreshOwner();
      router.push("/manage");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col px-6 pb-8 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <button type="button" onClick={() => router.push("/")} aria-label="Back" className="glass flex h-11 w-11 items-center justify-center rounded-full">
        <Icon name="chevron-left" className="h-6 w-6" />
      </button>

      <div className="mt-8">
        <p className="script text-lg text-ink/75">Welcome back</p>
        <h1 className="poster mt-1 text-[3.2rem] text-ink">Cafe owner</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink/70">
          Login with the email and password from your CafeWave package.
        </p>
      </div>

      {owner && (
        <p className="glass mt-4 rounded-2xl p-3 text-sm">
          You’re signed in as <b>{owner.name}</b>.{" "}
          <button className="font-bold text-coral underline" onClick={() => router.push("/manage")}>Go to manage</button>
        </p>
      )}

      <form onSubmit={submit} className="glass mt-6 flex flex-col gap-3 rounded-[2rem] p-5">
        <input
          className="input"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="input"
          type="password"
          autoComplete="current-password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="rounded-xl bg-poster/25 px-3 py-2 text-sm font-medium text-cream backdrop-blur-md">{error}</p>}
        {showPurchase && (
          <a
            href={CAFEWAVE_PURCHASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-subtle flex items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-3 text-sm font-bold text-coral"
          >
            <Icon name="external" className="h-4 w-4" /> Buy a package to get your login details
          </a>
        )}
        <button type="submit" disabled={busy} className="btn-primary mt-1 h-14 rounded-full text-base font-bold">
          {busy ? "Please wait…" : "Login"}
        </button>
      </form>

      <div className="glass mt-5 rounded-2xl p-4 text-center">
        <p className="text-sm text-cream/65">New to CafeWave?</p>
        <a
          href={CAFEWAVE_PURCHASE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-coral underline underline-offset-4"
        >
          Buy a package on our website <Icon name="external" className="h-4 w-4" />
        </a>
      </div>

      <button
        type="button"
        onClick={() => {
          setEmail("bluebean@demo.cafe");
          setPassword("demo1234");
          setError("");
          setShowPurchase(false);
        }}
        className="glass mt-auto rounded-2xl border border-dashed border-white/25 p-3 text-left text-xs text-cream/65"
      >
        <span className="font-bold text-cream">Try the demo cafe</span> — tap to fill in
        <br />
        bluebean@demo.cafe · demo1234
      </button>
    </div>
  );
}
