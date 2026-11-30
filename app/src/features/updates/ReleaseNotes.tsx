import { Fragment, type ReactNode } from "react";

/** A block of the release notes: a heading, a paragraph or a bulleted list. */
type Block =
  | { kind: "heading"; level: number; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: string[] };

/**
 * Split release notes into headings, paragraphs and lists. The notes only use this subset
 * of Markdown; anything else is shown as text.
 */
function parseBlocks(markdown: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: string[] | null = null;

  const flush = () => {
    if (paragraph.length) blocks.push({ kind: "paragraph", text: paragraph.join(" ") });
    if (list) blocks.push({ kind: "list", items: list });
    paragraph = [];
    list = null;
  };

  for (const raw of markdown.split(/\r?\n/)) {
    const line = raw.trim();
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    const item = /^[-*]\s+(.*)$/.exec(line);
    if (!line) {
      flush();
    } else if (heading) {
      flush();
      blocks.push({ kind: "heading", level: heading[1].length, text: heading[2] });
    } else if (item) {
      if (paragraph.length) flush();
      (list ??= []).push(item[1]);
    } else if (list) {
      list[list.length - 1] += ` ${line}`;
    } else {
      paragraph.push(line);
    }
  }
  flush();
  return blocks;
}

/** Bold text, inline code and links of one line; links are shown as their text. */
function inline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-semibold text-(--text)">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={index} className="rounded-[4px] bg-(--bg-input) px-1 py-px font-mono text-[11.5px] text-(--text)">
          {part.slice(1, -1)}
        </code>
      );
    }
    const link = /^\[([^\]]+)\]\([^)]+\)$/.exec(part);
    return <Fragment key={index}>{link ? link[1] : part}</Fragment>;
  });
}

/**
 * Properties for the {@link ReleaseNotes} component.
 */
interface ReleaseNotesProps {
  /** Notes of the release, in Markdown. */
  markdown: string;
}

/**
 * Release notes rendered from their Markdown: headings, paragraphs, bulleted lists, bold
 * text, inline code and link texts. The title of the notes is left out, since the dialog
 * already names the version.
 */
export function ReleaseNotes({ markdown }: ReleaseNotesProps) {
  const blocks = parseBlocks(markdown).filter((block, index) => !(index === 0 && block.kind === "heading" && block.level === 1));
  return (
    <div className="flex flex-col gap-2.5 text-[12.5px] leading-relaxed text-(--text-soft)">
      {blocks.map((block, index) => {
        if (block.kind === "heading") {
          return (
            <h3 key={index} className="pt-1 text-[13px] font-semibold text-(--text)">
              {inline(block.text)}
            </h3>
          );
        }
        if (block.kind === "list") {
          return (
            <ul key={index} className="flex list-disc flex-col gap-1.5 pl-4 marker:text-(--muted)">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{inline(item)}</li>
              ))}
            </ul>
          );
        }
        return <p key={index}>{inline(block.text)}</p>;
      })}
    </div>
  );
}
