import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { REGULATOR, SURESEN_IO } from "@/lib/popia";
import { useAppStore } from "@/lib/store";

export const Route = createFileRoute("/privacy")({ component: Privacy });

function Privacy() {
  const projects = useAppStore((s) => s.projects);
  const media = useAppStore((s) => s.media);
  const wipeAll = useAppStore((s) => s.wipeAll);
  const exportAccessCopy = useAppStore((s) => s.exportAccessCopy);
  const [confirmWipe, setConfirmWipe] = useState(false);

  async function onWipe() {
    await wipeAll();
    setConfirmWipe(false);
    toast.success("> local records erased");
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="title-glow mb-2 text-3xl md:text-4xl">./privacy_popia</h1>
      <p className="mb-8 text-muted">
        Protection of Personal Information Act 4 of 2013 — how this console handles information.
      </p>

      <article className="panel space-y-6 p-6 md:p-8 text-sm leading-relaxed text-muted">
        <section>
          <h2 className="mb-2 font-mono text-neon-cyan">Responsible party</h2>
          <p>
            {SURESEN_IO.party} is the responsible party for this internal Website Builder. Information Officer:{" "}
            {SURESEN_IO.officer}, <a className="text-neon-cyan" href={`mailto:${SURESEN_IO.email}`}>{SURESEN_IO.email}</a>,{" "}
            {SURESEN_IO.phone}.
          </p>
        </section>

        <section>
          <h2 className="mb-2 font-mono text-neon-cyan">What this console stores</h2>
          <p>
            Projects, website copy, contact details you type, and media you upload are saved <strong className="text-fg">only in this browser</strong> (IndexedDB). Nothing is sent to a SureSen server by this tool. ZIP exports and hosting uploads are actions you take on purpose.
          </p>
          <p className="mt-2">
            Currently on this device: {projects.length} project{projects.length === 1 ? "" : "s"}, {media.length} media item{media.length === 1 ? "" : "s"}.
          </p>
        </section>

        <section>
          <h2 className="mb-2 font-mono text-neon-cyan">Purpose and lawful basis</h2>
          <p>
            Information is processed to design, preview, and export a customer website — performance of a contract and SureSen’s legitimate interest in delivering the work. Photographs of identifiable people are published only where staff confirm consent. Generated contact forms collect visitor details on the basis of the visitor’s consent.
          </p>
        </section>

        <section>
          <h2 className="mb-2 font-mono text-neon-cyan">What we do not do</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>No marketing cookies, analytics pixels, or ad tracking in this console or in exported sites.</li>
            <li>No sale or sharing of personal information for third-party marketing.</li>
            <li>No collection of special personal information (health, biometric, children under 18) through generated forms.</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 font-mono text-neon-cyan">Operators and cross-border transfer</h2>
          <p>
            This console does not transfer records out of your browser. Exported websites may load Google Fonts (United States) and, if you set a Formspree or similar endpoint, submit enquiries to that operator. Those transfers must be disclosed on the customer privacy notice (they are, by default).
          </p>
        </section>

        <section>
          <h2 className="mb-2 font-mono text-neon-cyan">Retention</h2>
          <p>
            Records remain on this device until you delete the project, wipe this console, or clear the browser site data. Generated sites advise visitors that enquiries are kept for the retention period set on the project (default 12 months).
          </p>
        </section>

        <section>
          <h2 className="mb-2 font-mono text-neon-cyan">Your rights</h2>
          <p>
            Data subjects may request access, correction, deletion, or object to processing via the Information Officer. You may complain to the {REGULATOR.name}:{" "}
            <a className="text-neon-cyan" href={`mailto:${REGULATOR.email}`}>{REGULATOR.email}</a> ·{" "}
            <a className="text-neon-cyan" href={REGULATOR.web} target="_blank" rel="noreferrer">
              {REGULATOR.web}
            </a>
          </p>
        </section>

        <section>
          <h2 className="mb-2 font-mono text-neon-cyan">Exercise rights on this device</h2>
          <p className="mb-4">
            Download an access copy of project records, permanently delete a single project from its dashboard card, or erase everything stored here. Wiping this console does not re-create the sample projects.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-ghost" onClick={() => void exportAccessCopy()}>
              Download access copy
            </button>
            {confirmWipe ? (
              <>
                <button type="button" className="btn-danger" onClick={() => void onWipe()}>
                  Confirm erase all
                </button>
                <button type="button" className="btn-ghost" onClick={() => setConfirmWipe(false)}>
                  Cancel
                </button>
              </>
            ) : (
              <button type="button" className="btn-danger" onClick={() => setConfirmWipe(true)}>
                Erase all local records
              </button>
            )}
          </div>
        </section>
      </article>
    </div>
  );
}
