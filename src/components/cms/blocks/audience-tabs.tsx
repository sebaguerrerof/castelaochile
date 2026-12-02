"use client";

import { useEffect, useId, useRef, useState } from "react";

import type { BlockData } from "@/lib/cms/schemas";

type Item = BlockData<"feature_cards">["items"][number];

/**
 * "For me / For a relative": the tab is the item's title, the panel heading its subtitle and the panel text
 * its description. One link under the panels opens WhatsApp with a message that matches the selected tab.
 */
export function AudienceTabs({ items, label, whatsapp, linkLabel, messages }: { items: Item[]; label: string; whatsapp: string | null; linkLabel: string; messages: string[] }) {
  const base = useId();
  const [active, setActive] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const select = (index: number, focus = false) => { setActive(index); if (focus) tabs.current[index]?.focus(); };
  useEffect(() => {
    // "Busco ayuda para un familiar" (any link marked data-family-link) opens the relative's tab.
    const open = () => setActive(Math.min(1, items.length - 1));
    const links = Array.from(document.querySelectorAll("[data-family-link]"));
    links.forEach((link) => link.addEventListener("click", open));
    return () => links.forEach((link) => link.removeEventListener("click", open));
  }, [items.length]);
  function onKeyDown(event: React.KeyboardEvent, index: number) {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + items.length) % items.length;
    select(next, true);
  }
  const message = messages[active] || (active === 0 ? "Hola, me gustaría recibir orientación sobre los tratamientos de Castelao." : "Hola, busco orientación para un familiar.");
  const href = whatsapp ? whatsapp + "?text=" + encodeURIComponent(message) : "/contacto";
  return <div className="step-content">
    <div aria-label={label} className="person-tabs" role="tablist">{items.map((item, index) => <button aria-controls={base + "-panel-" + index} aria-selected={active === index} id={base + "-tab-" + index} key={index} onClick={() => select(index)} onKeyDown={(event) => onKeyDown(event, index)} ref={(node) => { tabs.current[index] = node; }} role="tab" tabIndex={active === index ? 0 : -1} type="button">{item.title}</button>)}</div>
    {items.map((item, index) => <div aria-labelledby={base + "-tab-" + index} className="tab-panel" hidden={active !== index} id={base + "-panel-" + index} key={index} role="tabpanel" tabIndex={0}>{item.subtitle && <h3>{item.subtitle}</h3>}<p>{item.description}</p></div>)}
    <a className="text-link" href={href} id="start-conversation" rel="noopener" target={whatsapp ? "_blank" : undefined}>{linkLabel}</a>
  </div>;
}
