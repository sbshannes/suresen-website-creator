import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export function Shortcuts() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (e.key === "?" && !typing) {
        e.preventDefault();
        setOpen((v) => !v);
        return;
      }
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (typing) return;
      if (e.key === "n") {
        e.preventDefault();
        void navigate({ to: "/new" });
      }
      if (e.key === "h") {
        e.preventDefault();
        void navigate({ to: "/" });
      }
      if (e.key === "v") {
        e.preventDefault();
        void navigate({ to: "/vault" });
      }
      if (e.key === "p") {
        e.preventDefault();
        void navigate({ to: "/privacy" });
      }
      if (e.key === "/" && pathname === "/") {
        e.preventDefault();
        document.getElementById("project-search")?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, pathname]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-navy/45 p-4"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-label="Keyboard shortcuts"
    >
      <div className="panel w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
        <p className="eyebrow">Shortcuts</p>
        <h2 className="mb-4 text-3xl">Keyboard map</h2>
        <ul className="space-y-2 text-sm text-muted">
          <Row k="n" label="New project" />
          <Row k="h" label="Home / dashboard" />
          <Row k="v" label="Media vault" />
          <Row k="p" label="Privacy / POPIA" />
          <Row k="/" label="Focus project search" />
          <Row k="⌘S" label="Save project (editor)" />
          <Row k="⌘↵" label="Generate website (editor)" />
          <Row k="?" label="Toggle this map" />
        </ul>
      </div>
    </div>
  );
}

function Row({ k, label }: { k: string; label: string }) {
  return (
    <li className="flex items-center justify-between gap-4">
      <span>{label}</span>
      <kbd className="rounded-full border border-line bg-bg px-2.5 py-0.5 font-semibold text-amber-dark">{k}</kbd>
    </li>
  );
}
