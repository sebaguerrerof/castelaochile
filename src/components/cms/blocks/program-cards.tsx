import Link from "next/link";

import { ResponsiveImg } from "@/components/shared/responsive-img";
import type { BlockData } from "@/lib/cms/schemas";

type Item = BlockData<"feature_cards">["items"][number];
const toneClass = { sky: "program-sky", soft: "program-peach", orange: "program-peach", blue: "program-navy" } as const;
const defaultTones = ["sky", "orange", "blue"] as const;

/** Program cards in a three-column grid: a photo (or an amber panel for online) over the text. */
export function ProgramCards({ items }: { items: Item[] }) {
  return <div className="program-grid">{items.map((item, index) => {
    const tone = item.tone ?? defaultTones[index % 3];
    return <article className={"program " + toneClass[tone]} key={index}>
      {item.image ? <ResponsiveImg alt={item.image.alt} sizes="(max-width: 760px) 100vw, 33vw" src={item.image.src} /> : <div aria-hidden="true" className="online-art"><span>{item.subtitle || item.title}</span>{item.caption && <span>{item.caption}</span>}</div>}
      <div className="program-content"><h3>{item.title}</h3><p>{item.description}</p>{item.href && <Link className="program-link" href={item.href}>{item.linkLabel || "Conocer más"}</Link>}</div>
    </article>;
  })}</div>;
}
