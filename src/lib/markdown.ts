import { escapeHtml } from "./utils";

/** Tiny markdown: headings, paragraphs, lists, **bold**, *italic*. */
export function markdownToHtml(source: string): string {
  const blocks = source.trim().split(/\n{2,}/);
  return blocks
    .map((block) => {
      const trimmed = block.trim();
      const heading = trimmed.match(/^(#{2,3})\s+([^\n]+)$/);
      if (heading) {
        const tag = heading[1] === "###" ? "h3" : "h2";
        return `<${tag}>${inline(heading[2]!)}</${tag}>`;
      }
      const lines = block.split("\n").map((line) => {
        const t = line.trim();
        if (t.startsWith("- ")) {
          return `<li>${inline(t.slice(2))}</li>`;
        }
        return inline(line);
      });
      if (lines.every((l) => l.startsWith("<li>"))) {
        return `<ul>${lines.join("")}</ul>`;
      }
      return `<p>${lines.join("<br>")}</p>`;
    })
    .join("");
}

function inline(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>");
}
