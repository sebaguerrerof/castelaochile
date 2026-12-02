import { sanitizeBlogHtml } from "@/lib/blog/content";

type Options = {
  /** The first paragraph gets this class (the home introduction uses it for the serif statement). */
  firstParagraphClass?: string;
  listClass?: string;
};

const TOP_LEVEL = /<(p|ul|ol|blockquote|h2|h3|h4)\b[^>]*>([\s\S]*?)<\/\1>/g;

/**
 * Renders sanitized editorial HTML as bare top-level elements (no wrapper), so the markup
 * matches the design's hand-written pages: <p>, <ul>, and the clinical note as <p class="clinical-note">.
 * `cta` is placed inside a <p> before the first clinical note, or at the end.
 */
export function ProseBlocks({ html, firstParagraphClass, listClass, cta }: { html: string; cta?: React.ReactNode } & Options) {
  const clean = sanitizeBlogHtml(html);
  const nodes: React.ReactNode[] = [];
  let paragraphs = 0;
  let key = 0;
  let ctaDone = !cta;
  for (const match of clean.matchAll(TOP_LEVEL)) {
    const [, tag, inner] = match;
    const index = key++;
    if (tag === "blockquote" && !ctaDone) { nodes.push(<p key={"cta" + index}>{cta}</p>); ctaDone = true; }
    if (tag === "p") nodes.push(<p className={paragraphs++ === 0 ? firstParagraphClass : undefined} dangerouslySetInnerHTML={{ __html: inner }} key={index} />);
    else if (tag === "blockquote") nodes.push(<p className="clinical-note" dangerouslySetInnerHTML={{ __html: inner.replace(/<\/?p>/g, "") }} key={index} />);
    else if (tag === "ul") nodes.push(<ul className={listClass} dangerouslySetInnerHTML={{ __html: inner }} key={index} />);
    else if (tag === "ol") nodes.push(<ol dangerouslySetInnerHTML={{ __html: inner }} key={index} />);
    else if (tag === "h2") nodes.push(<h2 dangerouslySetInnerHTML={{ __html: inner }} key={index} />);
    else if (tag === "h3") nodes.push(<h3 dangerouslySetInnerHTML={{ __html: inner }} key={index} />);
    else nodes.push(<h4 dangerouslySetInnerHTML={{ __html: inner }} key={index} />);
  }
  if (!ctaDone) nodes.push(<p key="cta">{cta}</p>);
  return <>{nodes}</>;
}

/** Plain text where a line break becomes <br>, used for titles and short texts that break in two lines. */
export function Lines({ text }: { text: string }) {
  const lines = text.split("\n");
  return <>{lines.map((line, index) => <span key={index} style={{ display: "contents" }}>{index > 0 && <br />}{line}</span>)}</>;
}
