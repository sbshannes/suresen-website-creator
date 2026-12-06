import { Link, useRouterState } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import { useAppStore } from "@/lib/store";
import { Shortcuts } from "./Shortcuts";
import { Tour } from "./Tour";
import { Typewriter } from "./Typewriter";
import { PopiaGate } from "./PopiaGate";

const NAV = [
  { to: "/", label: "./Home", hash: undefined as string | undefined },
  { to: "/", label: "./Projects", hash: "projects" },
  { to: "/new", label: "./New Project", hash: undefined },
  { to: "/vault", label: "./Media Vault", hash: undefined },
  { to: "/privacy", label: "./Privacy", hash: undefined },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const hydrate = useAppStore((s) => s.hydrate);
  const ready = useAppStore((s) => s.ready);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-screen text-fg">
      <header className="relative sticky top-0 z-40 flex items-center justify-between overflow-x-clip border-b-2 border-neon-purple bg-bg/95 px-[5%] py-3 shadow-[0_0_20px_rgba(157,78,221,0.5)] backdrop-blur-md">
        <Link to="/" className="relative z-10 flex h-11 min-w-0 items-center gap-2 no-underline" aria-label="SureSen home">
          <span
            className="text-lg font-extrabold tracking-[0.18em] text-fg md:hidden"
            style={{ textShadow: "0 0 10px var(--color-neon-cyan)" }}
          >
            SURESEN
          </span>
          <video
            src="/brand/newlogovideo.mp4"
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            className="hidden h-11 w-32 object-contain object-left md:block"
            style={{ filter: "drop-shadow(0 0 10px var(--color-neon-cyan))" }}
          />
        </Link>

        <button
          className="z-50 flex h-11 w-11 flex-col items-center justify-center gap-1.5 md:hidden"
          aria-label="Menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? (
            <X className="size-6 text-neon-pink" />
          ) : (
            <>
              <span className="block h-[3px] w-8 bg-neon-cyan shadow-[0_0_8px_var(--color-neon-cyan)]" />
              <span className="block h-[3px] w-8 bg-neon-cyan shadow-[0_0_8px_var(--color-neon-cyan)]" />
              <span className="block h-[3px] w-8 bg-neon-cyan shadow-[0_0_8px_var(--color-neon-cyan)]" />
            </>
          )}
        </button>

        <nav
          className={
            open
              ? "absolute top-full left-0 flex w-full flex-col items-center gap-1 border-b-2 border-neon-pink bg-bg/98 py-4 shadow-[0_15px_25px_rgba(255,0,127,0.4)]"
              : "hidden items-center gap-3 md:flex"
          }
        >
          {NAV.map((item) => {
            const active =
              (item.to === "/" && item.label === "./Home" && pathname === "/") ||
              (item.to === "/new" && pathname === "/new") ||
              (item.to === "/vault" && pathname === "/vault") ||
              (item.to === "/privacy" && pathname === "/privacy") ||
              (item.label === "./Projects" && pathname.startsWith("/projects"));
            return (
              <Link
                key={item.label}
                to={item.to}
                hash={item.hash}
                className={active ? "nav-link nav-link-active" : "nav-link"}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1180px] px-4 py-8 md:px-6 md:py-10">{ready ? children : <Boot />}</main>

      <footer className="mt-16 border-t border-line px-4 py-10 text-center text-sm text-muted">
        <p>
          © {new Date().getFullYear()} SureSen Business Services · Internal Website Builder
        </p>
        <p className="mt-2">
          <Link to="/privacy" className="text-neon-cyan">
            Privacy (POPIA)
          </Link>
          {" · "}Information Officer: Belinda Craill
        </p>
      </footer>

      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          style: {
            background: "#0c0524",
            border: "1px solid #2c0e4d",
            color: "#fff",
            fontFamily: "Courier New, monospace",
          },
        }}
      />
      <Shortcuts />
      <PopiaGate />
      <Tour />
    </div>
  );
}

function Boot() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 font-mono text-neon-cyan">
        <p className="text-sm tracking-widest">
          {"> "}
          <Typewriter phrases={["booting deployment console…"]} loop={false} />
        </p>
    </div>
  );
}
