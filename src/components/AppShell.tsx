"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import AppProvider, { useApp } from "./AppProvider";
import PlayerProvider from "./PlayerProvider";
import { FullPlayer, MiniPlayer } from "./Player";
import SongSheet from "./SongSheet";
import { Icon, type IconName } from "./icons";
import Cover from "./Cover";

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <AppProvider>
      <PlayerProvider>
        <Shell>{children}</Shell>
      </PlayerProvider>
    </AppProvider>
  );
}

function Logo({ size = "text-6xl" }: { size?: string }) {
  return (
    <div className="relative inline-block">
      <h1 className={`poster ${size} text-cream`}>Cafe</h1>
      <span className={`script absolute -bottom-2 left-[38%] -rotate-6 whitespace-nowrap text-poster drop-shadow-[0_2px_0_rgba(5,32,47,0.6)] ${size === "text-6xl" ? "text-5xl" : "text-6xl"}`}>
        Wave
      </span>
    </div>
  );
}

function Splash() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center">
      <div className="splash-in flex flex-col items-center gap-8">
        <div className="glass flex h-24 w-24 items-center justify-center rounded-[2rem] text-5xl">🎧</div>
        <div className="pb-4">
          <Logo />
        </div>
      </div>
    </div>
  );
}

function Welcome({ onDismiss }: { onDismiss: () => void }) {
  const { enterGuest } = useApp();
  const router = useRouter();
  const demo = [
    { e: "☕", h: 205, n: "Blue Bean" },
    { e: "🎾", h: 8, n: "Court & Coffee" },
    { e: "🍹", h: 330, n: "Pool Party" },
  ];
  return (
    <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[430px] flex-col px-6 pb-8 pt-[max(2rem,env(safe-area-inset-top))]">
      <p className="script text-center text-lg text-cream/80">Music from your favourite cafes</p>

      <div className="mt-10 fade-up">
        <div className="relative">
          <h1 className="poster text-[6.5rem] text-cream">Cafe</h1>
          <span className="script absolute -bottom-4 left-[26%] -rotate-6 text-[5.5rem] leading-none text-poster drop-shadow-[0_3px_0_rgba(5,32,47,0.6)]">
            Wave
          </span>
        </div>
      </div>

      <div className="relative mt-16 flex h-44 items-center justify-center">
        {demo.map((d, i) => (
          <div
            key={d.n}
            className="glass absolute rounded-[1.6rem] p-2 fade-up"
            style={{ transform: `translateX(${(i - 1) * 96}px) rotate(${(i - 1) * 7}deg) translateY(${i === 1 ? -8 : 6}px)`, animationDelay: `${i * 80}ms`, zIndex: i === 1 ? 2 : 1 }}
          >
            <Cover hue={d.h} emoji={d.e} className="h-32 w-28 rounded-[1.2rem]" />
            <p className="mt-1.5 max-w-28 truncate text-center text-xs font-semibold">{d.n}</p>
          </div>
        ))}
      </div>

      <p className="mt-10 text-center text-[15px] leading-relaxed text-cream/70">
        Pick a cafe, hear what is playing on their speakers, save the songs you love and take them home.
      </p>

      <div className="mt-auto flex flex-col gap-3 pt-8">
        <button
          type="button"
          onClick={() => {
            onDismiss();
            router.push("/login");
          }}
          className="btn-primary flex h-14 items-center justify-center gap-2 rounded-full text-base font-bold"
        >
          <Icon name="settings" className="h-5 w-5" /> Login as cafe owner
        </button>
        <button
          type="button"
          onClick={() => {
            onDismiss();
            enterGuest();
          }}
          className="btn-cream flex h-14 items-center justify-center gap-2 rounded-full text-base font-bold"
        >
          <Icon name="user" className="h-5 w-5" /> Continue as guest
        </button>
        <p className="pt-1 text-center text-xs text-cream/45">Cafe owners can upload their own playlists.</p>
      </div>
    </div>
  );
}

function BottomNav() {
  const pathname = usePathname();
  const { owner } = useApp();
  const items: { href: string; label: string; icon: IconName }[] = [
    { href: "/", label: "Home", icon: "home" },
    { href: "/library", label: "Library", icon: "library" },
    ...(owner ? [{ href: "/manage", label: "Manage", icon: "settings" as IconName }] : []),
    { href: "/profile", label: "Profile", icon: "user" },
  ];
  return (
    <nav className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-3">
      <div className="glass-deep flex items-center justify-around rounded-[1.8rem] p-1.5">
        {items.map((it) => {
          const active = it.href === "/" ? pathname === "/" || pathname.startsWith("/cafe") : pathname.startsWith(it.href);
          return (
            <Link
              key={it.href}
              href={it.href}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-[1.4rem] py-2 text-[11px] font-semibold transition-colors ${active ? "btn-primary !shadow-none" : "text-cream/55"}`}
            >
              <Icon name={it.icon} className="h-[22px] w-[22px]" />
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function Toast() {
  const { toast } = useApp();
  return (
    <div className={`pointer-events-none fixed left-1/2 top-[max(1rem,env(safe-area-inset-top))] z-[80] -translate-x-1/2 transition-all duration-300 ${toast ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"}`}>
      <div className="glass-deep whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold">{toast}</div>
    </div>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const { hydrated, guest, owner } = useApp();
  const pathname = usePathname();
  const [timerDone, setTimerDone] = useState(false);
  const [welcomeDismissed, setWelcomeDismissed] = useState(pathname !== "/");

  // splash screen: 300 ms
  useEffect(() => {
    const t = setTimeout(() => setTimerDone(true), 300);
    return () => clearTimeout(t);
  }, []);

  // Once the visitor has opened another screen, don't bring the welcome
  // screen back when they navigate home or use the browser back button.
  useEffect(() => {
    if (pathname !== "/" && !welcomeDismissed) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setWelcomeDismissed(true);
    }
  }, [pathname, welcomeDismissed]);

  if (!timerDone || !hydrated) return <Splash />;

  const isLogin = pathname === "/login";
  const authed = guest || !!owner;

  if (!authed && !isLogin && pathname === "/" && !welcomeDismissed) {
    return <Welcome onDismiss={() => setWelcomeDismissed(true)} />;
  }

  return (
    <div className="relative z-10 mx-auto min-h-dvh w-full max-w-[430px]">
      <main className={isLogin ? "" : "pb-[170px]"}>{children}</main>
      {!isLogin && (
        <>
          <MiniPlayer />
          <BottomNav />
        </>
      )}
      <FullPlayer />
      <SongSheet />
      <Toast />
    </div>
  );
}
