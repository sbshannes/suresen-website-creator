import { useEffect, useState } from "react";

export function Typewriter({
  phrases,
  loop = true,
}: {
  phrases: string[];
  loop?: boolean;
}) {
  const [text, setText] = useState("");
  const [index, setIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const phrase = phrases[index % phrases.length] ?? "";
    const done = !loop && index >= phrases.length - 1 && text === phrase && !deleting;
    if (done) return;

    let delay = deleting ? 36 : 72;
    if (!deleting && text === phrase) delay = 1800;
    if (deleting && text === "") delay = 400;

    const t = window.setTimeout(() => {
      if (!deleting && text === phrase) {
        if (loop) setDeleting(true);
        return;
      }
      if (deleting && text === "") {
        setDeleting(false);
        setIndex((i) => i + 1);
        return;
      }
      const next = deleting ? phrase.slice(0, text.length - 1) : phrase.slice(0, text.length + 1);
      setText(next);
    }, delay);
    return () => window.clearTimeout(t);
  }, [text, deleting, index, phrases, loop]);

  return (
    <span>
      {text}
      <span className="ml-0.5 text-neon-pink" style={{ animation: "blink 0.7s infinite" }}>
        |
      </span>
    </span>
  );
}
