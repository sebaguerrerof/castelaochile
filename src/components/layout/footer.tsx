import Link from "next/link";
import { ResponsiveImg } from "@/components/shared/responsive-img";

import { contactConfig } from "@/config/contact";
import { navigationItems } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import type { ContactConfig, NavigationItem } from "@/types/site";
import { Lines } from "@/components/cms/prose-blocks";
import type { SiteSettings } from "@/lib/cms/schemas";
import { formatContactNumber } from "@/lib/format-contact-number";

type FooterProps = { items?: readonly NavigationItem[]; contact?: ContactConfig; notice?: string; settings?: SiteSettings };

const defaultTagline = "Tratamiento de adicciones para adultos. Ñuñoa y online en todo Chile.";

/** Address in three lines: street, building details and neighbourhood (the city is cut off the saved address). */
function addressLines(settings?: SiteSettings) {
  const manual = (settings?.footerAddress ?? "").split("\n").map((line) => line.trim()).filter(Boolean);
  if (manual.length) return manual;
  const city = settings?.city ?? "";
  let street = (settings?.streetAddress ?? "").replace(/\.$/, "").trim();
  if (city && street.toLowerCase().includes(city.toLowerCase())) street = street.slice(0, street.toLowerCase().lastIndexOf(city.toLowerCase())).replace(/[,\s]+$/, "");
  const first = street.indexOf(",");
  return [first > 0 ? street.slice(0, first) : street, first > 0 ? street.slice(first + 1).trim() : "", city].filter(Boolean);
}

/** Light footer written with the markup of the approved design: brand, address, contact, every page and a closing line. */
export function Footer({ items = navigationItems, contact = contactConfig, settings }: FooterProps) {
  const links = items.filter((item, index) => item.href !== "/" && items.findIndex((other) => other.href === item.href) === index);
  const faq = links.find((item) => item.href === "/preguntas-frecuentes");
  const phone = contact.whatsapp || contact.phone;
  const tagline = (settings?.footerTagline || defaultTagline).replace(/\.\s+(?=\p{Lu})/gu, ".\n");
  const lines = addressLines(settings);
  const map = settings?.mapsUrl || (lines.length ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(lines.join(" ")) : "");
  return <footer className="footer">
    <div className="wrap footer-grid">
      <div><Link className="footer-brand" href="/"><ResponsiveImg alt="Instituto Castelao" height={913} sizes="170px" src="/images/castelao-vertical-color.png" width={1754} /></Link><p><Lines text={tagline} /></p></div>
      {lines.length > 0 && <div><h3>{settings?.footerAddressTitle || "Encuéntranos"}</h3><address>{lines.map((line, index) => <span key={index} style={{ display: "contents" }}>{index > 0 && <br />}{line}</span>)}</address>{map && <a className="text-link" href={map} rel="noopener" target="_blank">{settings?.footerMapLabel || "Ver cómo llegar"}</a>}</div>}
      <div><h3>{settings?.footerContactTitle || "Contacto"}</h3>{phone && <a href={"tel:" + phone.replace(/[^\d+]/g, "")}>{formatContactNumber(phone)}</a>}{contact.email && <a href={"mailto:" + contact.email}>{contact.email}</a>}{faq && <Link href={faq.href}>{faq.label}</Link>}</div>
    </div>
    {links.length > 0 && <nav aria-label="Todas las páginas" className="footer-sitemap wrap">{links.map((item) => <Link href={item.href} key={item.href}>{item.label}</Link>)}</nav>}
    <div className="footer-bottom wrap"><span>{siteConfig.name}</span>{settings?.privacyUrl && <Link href={settings.privacyUrl}>{settings.privacyLabel}</Link>}<Link href="/">{settings?.footerHomeLabel || "Volver al inicio"}</Link></div>
  </footer>;
}
