"use client";

import Link from "next/link";
import { ResponsiveImg } from "@/components/shared/responsive-img";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navigationItems, primaryNavigationHrefs } from "@/config/navigation";
import { isPublicLinkActive } from "@/lib/public-navigation";
import { isExternalHref } from "@/lib/external-link";
import type { NavigationItem } from "@/types/site";

type HeaderProps = { items?: readonly NavigationItem[]; evaluationUrl?: string; evaluationLabel?: string; contactUrl?: string; contactLabel?: string; primaryHrefs?: readonly string[] };

/**
 * Header written with the markup and class names of the approved design: logo, five main links and one
 * button. On small screens the button stays and a menu lists every page. The bar is transparent over the
 * opening photo and turns Castelao blue as soon as the page moves (the flag is read by the stylesheet).
 */
export function Header({ items = navigationItems, evaluationUrl = "/contacto", evaluationLabel = "Agendar evaluación", contactUrl = "/contacto", contactLabel = "Conversemos", primaryHrefs = primaryNavigationHrefs }: HeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const links = items.filter((item, index) => item.href !== "/" && items.findIndex((other) => other.href === item.href) === index);
  const primary = primaryHrefs.map((href) => links.find((item) => item.href === href)).filter((item): item is NavigationItem => !!item);
  useEffect(() => {
    const root = document.querySelector(".public-site");
    const sync = () => root?.toggleAttribute("data-header-scrolled", window.scrollY > 48);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("pageshow", sync);
    return () => { window.removeEventListener("scroll", sync); window.removeEventListener("pageshow", sync); root?.removeAttribute("data-header-scrolled"); };
  }, []);
  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); button.current?.focus(); } };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open]);
  const evaluation = isExternalHref(evaluationUrl)
    ? <a className="button header-action header-evaluation" href={evaluationUrl} rel="noopener noreferrer" target="_blank">{evaluationLabel}<span className="sr-only"> (se abre en una pestaña nueva)</span></a>
    : <Link className="button header-action header-evaluation" href={evaluationUrl}>{evaluationLabel}</Link>;
  return <>
    <header className="header wrap">
      <Link aria-label="Instituto Castelao Chile, inicio" className="brand" href="/"><ResponsiveImg alt="Instituto Castelao" eager height={913} sizes="(max-width: 760px) 110px, 150px" src="/images/castelao-vertical-color.png" width={1754} /></Link>
      <nav aria-label="Principal" className="desktop-nav">{primary.map((item) => <Link aria-current={isPublicLinkActive(pathname, item.href) ? "page" : undefined} href={item.href} key={item.href}>{item.label}</Link>)}</nav>
      <div className="header-actions"><Link className="button header-action" href={contactUrl}>{contactLabel}</Link>{evaluation}</div>
      <button aria-controls="mobile-menu" aria-expanded={open} aria-label={open ? "Cerrar menú" : "Abrir menú"} className="menu-button" onClick={() => setOpen((value) => !value)} ref={button} type="button"><span /><span /></button>
    </header>
    <nav aria-label="Navegación móvil" className="mobile-menu" hidden={!open} id="mobile-menu"><a className="button mobile-evaluation" href={evaluationUrl} onClick={() => setOpen(false)} rel={isExternalHref(evaluationUrl) ? "noopener noreferrer" : undefined} target={isExternalHref(evaluationUrl) ? "_blank" : undefined}><svg aria-hidden="true" fill="none" height="20" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="20"><rect height="16" rx="2" width="18" x="3" y="5" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>{evaluationLabel}</a>{links.map((item) => <Link href={item.href} key={item.href} onClick={() => setOpen(false)}>{item.label}</Link>)}</nav>
  </>;
}
