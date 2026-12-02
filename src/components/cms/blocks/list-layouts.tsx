import { Paragraphs } from "@/components/cms/blocks/service-list";
import type { BlockData } from "@/lib/cms/schemas";

type Item = BlockData<"feature_cards">["items"][number];

/** Definition list: the term on the left, its explanation on the right (the method's pillars). */
export function RowsList({ items }: { items: Item[] }) {
  return <dl className="definition-list">{items.map((item, index) => <div key={index}><dt>{item.title}</dt><dd>{item.description}</dd></div>)}</dl>;
}

/** A plain list: one line per item, a rule under each. */
export function PlainList({ items }: { items: Item[] }) {
  return <ul className="focus-list">{items.map((item, index) => <li key={index}>{item.title}</li>)}</ul>;
}

/** Grey panels side by side, each with a title, text and an optional button. */
export function BoxCards({ items }: { items: Item[] }) {
  return <>{items.map((item, index) => <section key={index}><h2>{item.title}</h2><div className="prose"><Paragraphs text={item.description} />{item.href && <p><a className="button button-blue" href={item.href}>{item.linkLabel || "Conocer más"}</a></p>}</div></section>)}</>;
}
