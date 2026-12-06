import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { POPIA_ACK_KEY, SURESEN_IO } from "@/lib/popia";

export function PopiaGate() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!localStorage.getItem(POPIA_ACK_KEY)) setOpen(true);
  }, []);

  if (!open) return null;

  function accept() {
    localStorage.setItem(POPIA_ACK_KEY, new Date().toISOString());
    setOpen(false);
    window.dispatchEvent(new Event("suresen-popia-accepted"));
  }

  return (
    <div className="fixed inset-0 z-[90] grid place-items-end bg-navy/55 p-4 md:place-items-center">
      <div className="panel w-full max-w-lg p-6 md:p-8">
        <p className="eyebrow">POPIA</p>
        <h2 className="mb-3 text-3xl">Operator duties</h2>
        <div className="mb-5 space-y-3 text-sm text-muted">
          <p>
            {SURESEN_IO.party} is the responsible party. You are using this studio as staff to produce a customer website.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Process customer and visitor information only to design, preview, export, and support that website.</li>
            <li>Do not upload photographs of identifiable people without their consent to publication.</li>
            <li>Records stay in this browser until you export or erase them. Hosting the ZIP is a further processing step you control.</li>
            <li>Do not collect special personal information (health, children under 18, ID numbers) through generated forms.</li>
          </ul>
          <p>
            Full notice:{" "}
            <Link to="/privacy" className="font-semibold text-blue" onClick={accept}>
              Privacy notice
            </Link>
            . Information Officer: {SURESEN_IO.officer}, {SURESEN_IO.email}.
          </p>
        </div>
        <div className="flex justify-end">
          <button type="button" className="btn-neon" onClick={accept}>
            I understand and will comply
          </button>
        </div>
      </div>
    </div>
  );
}
