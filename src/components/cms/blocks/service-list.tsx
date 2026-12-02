import type { BlockData } from "@/lib/cms/schemas";

type Item = BlockData<"feature_cards">["items"][number];

/** Paragraphs separated by a blank line. */
export function Paragraphs({ text }: { text: string }) {
  return <>{text.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean).map((part, index) => <p key={index}>{part}</p>)}</>;
}

/** Two-column list of services: a bold title and a short text, a thin rule under each. */
export function ServiceList({ items }: { items: Item[] }) {
  return <div className="service-list">{items.map((item, index) => <article key={index}><h3>{item.title}</h3><div className="prose"><Paragraphs text={item.description} /></div></article>)}</div>;
}
