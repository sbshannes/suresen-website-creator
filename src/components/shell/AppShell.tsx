import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import { useAppStore } from "@/lib/store";
import { Shortcuts } from "./Shortcuts";
import { Tour } from "./Tour";
import { PopiaGate } from "./PopiaGate";

const NAV = [
  { to: "/", label: "Home", hash: undefined as string | undefined, cta: false },
  { to: "/", label: "Projects", hash: "projects", cta: false },
  { to: "/vault", label: "Media vault", hash: undefined, cta: false },
  { to: "/privacy", label: "Privacy", hash: undefined, cta: false },
  { to: "/new", label: "New project", hash: undefined, cta: true },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const hydrate = useAppStore((s) => s.hydrate);
  const ready = useAppStore((s) => s.ready);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const hash = useRouterState({ select: (s) => s.location.hash.replace("#", "") });
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onScroll() {
      const top = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(top > 8);
      setProgress(max > 0 ? Math.min(1, top / max) : 0);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname, ready]);

  return (
    <div className="min-h-screen text-fg">
      <div className="scroll-progress" style={{ transform: `scaleX(${progress})` }} />
      <header className={scrolled ? "site-header scrolled" : "site-header"}>
        <div className="header-bar mx-auto w-full max-w-[1160px] px-4 md:px-8">
          <Link to="/" className="brand" aria-label="SureSen Business Services">
            <img src="/brand/logo-mark.png" alt="" width={298} height={187} className="brand-mark" />
            <span className="brand-text">
              <span className="brand-name">SureSen</span>
              <span className="brand-sub">Business Services</span>
            </span>
          </Link>

          <button
            className="nav-toggle"
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>

          <nav id="site-nav" className={open ? "site-nav open" : "site-nav"} aria-label="Main">
            <ul>
              {NAV.map((item) => {
                const active =
                  (item.label === "Home" && pathname === "/" && hash !== "projects") ||
                  (item.label === "Projects" && (pathname.startsWith("/projects") || (pathname === "/" && hash === "projects"))) ||
                  (item.to === "/new" && pathname === "/new") ||
                  (item.to === "/vault" && pathname === "/vault") ||
                  (item.to === "/privacy" && pathname === "/privacy");
                return (
                  <li key={item.label} className={item.cta ? "nav-cta" : undefined}>
                    <Link to={item.to} hash={item.hash} className={active ? "is-current" : undefined}>
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1160px] px-4 py-8 md:px-8 md:py-12">{ready ? children : <Boot />}</main>

      <footer className="site-footer">
        <div className="mx-auto grid w-full max-w-[1160px] gap-10 px-4 md:grid-cols-[1.4fr_1fr_1fr] md:px-8">
          <div>
            <Link to="/" className="brand" aria-label="SureSen Business Services">
              <img src="/brand/logo-mark.png" alt="" width={298} height={187} className="brand-mark" />
              <span className="brand-text">
                <span className="brand-name">SureSen</span>
                <span className="brand-sub">Business Services</span>
              </span>
            </Link>
            <p className="footer-about">Professional, mobile-friendly websites for South African businesses. This studio is for staff.</p>
          </div>
          <div>
            <h3>Studio</h3>
            <ul>
              <li>
                <Link to="/">Projects</Link>
              </li>
              <li>
                <Link to="/new">New project</Link>
              </li>
              <li>
                <Link to="/vault">Media vault</Link>
              </li>
              <li>
                <Link to="/privacy">Privacy (POPIA)</Link>
              </li>
            </ul>
          </div>
          <div>
            <h3>Contact</h3>
            <ul>
              <li>
                <a href="mailto:belindacraill@suresen.co.za">belindacraill@suresen.co.za</a>
              </li>
              <li>
                <a href="https://wa.me/27781208904" target="_blank" rel="noreferrer">
                  WhatsApp +27 78 120 8904
                </a>
              </li>
              <li>Information Officer: Belinda Craill</li>
              <li>South Africa</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom mx-auto w-full max-w-[1160px] px-4 md:px-8">
          <span>© {new Date().getFullYear()} SureSen Business Services. All rights reserved.</span>
          <span>Website Builder · internal studio</span>
        </div>
      </footer>

      <Toaster
        theme="light"
        position="bottom-right"
        toastOptions={{
          style: {
            background: "#ffffff",
            border: "1px solid #e4ded3",
            color: "#14202e",
            fontFamily: "Inter, Segoe UI, sans-serif",
            borderRadius: "14px",
            boxShadow: "0 8px 24px rgba(15, 39, 68, 0.12)",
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
    <div className="flex min-h-[40vh] items-center justify-center">
      <p className="text-muted">Loading the studio…</p>
    </div>
  );
}
