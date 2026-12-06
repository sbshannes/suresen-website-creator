import { useEffect, useState } from "react";
import { POPIA_ACK_KEY } from "@/lib/popia";

const STEPS = [
  {
    title: "./welcome",
    body: "This is the SureSen Website Builder — an internal console for spinning up one-page customer sites, previewing them, and exporting a hosting-ready ZIP.",
  },
  {
    title: "./projects",
    body: "Every customer gets a project. Search, filter by status, duplicate, archive, permanently delete, or export from the dashboard cards.",
  },
  {
    title: "./media_vault",
    body: "Drop photos and videos into the customer vault. Classify each as Event or Special, then pin it to Hero, Gallery, About, or the Specials banner. Publication requires likeness consent.",
  },
  {
    title: "./popia",
    body: "Every exported site ships a privacy notice, a required consent tick on the contact form, and no marketing cookies. Confirm media consent on the ./POPIA tab before a live ZIP.",
  },
  {
    title: "./generate",
    body: "Describe the look and feel — the engine picks layout, type, and colour. Generate, request changes, mark client approved, then download the ZIP.",
  },
];

const KEY = "suresen-wb-tour";

export function Tour() {
  const [step, setStep] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    function maybeStart() {
      if (localStorage.getItem(POPIA_ACK_KEY) && !localStorage.getItem(KEY)) setStep(0);
    }
    maybeStart();
    window.addEventListener("suresen-popia-accepted", maybeStart);
    return () => window.removeEventListener("suresen-popia-accepted", maybeStart);
  }, []);

  if (step === null) return null;
  const current = STEPS[step];
  if (!current) return null;

  function finish() {
    localStorage.setItem(KEY, "1");
    setStep(null);
  }

  return (
    <div className="fixed inset-0 z-[80] grid place-items-end bg-black/55 p-4 md:place-items-center">
      <div className="panel w-full max-w-lg p-6">
        <p className="label">first run · {step + 1}/{STEPS.length}</p>
        <h2 className="mb-3 font-mono text-xl text-neon-cyan">{current.title}</h2>
        <p className="mb-6 text-muted">{current.body}</p>
        <div className="flex flex-wrap justify-end gap-2">
          <button className="btn-ghost" onClick={finish}>
            Skip
          </button>
          {step < STEPS.length - 1 ? (
            <button className="btn-neon" onClick={() => setStep(step + 1)}>
              Next
            </button>
          ) : (
            <button className="btn-neon" onClick={finish}>
              Enter console
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
