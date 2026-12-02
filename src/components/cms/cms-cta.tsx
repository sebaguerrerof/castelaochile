import Link from "next/link";

import { whatsappHref } from "@/lib/contact-links";
import { isExternalHref } from "@/lib/external-link";
import type { BlockData, SiteSettings } from "@/lib/cms/schemas";

/** blue = default button; peach = amber button used over dark bands; white = white button; link = underlined text link. */
type CmsCtaProps = { cta: BlockData<"cta">["primaryCta"]; settings: SiteSettings; tone?: "blue" | "peach" | "white" | "link" };

/** Resolves where a CMS button points and renders it with the design's own button classes. */
export function CmsCta({ cta, settings, tone = "blue" }: CmsCtaProps) {
  const href = cta.target === "whatsapp" ? whatsappHref(settings.whatsapp) : cta.target === "evaluation" ? settings.evaluationUrl : cta.href;
  if (!href) return null;
  const className = tone === "link" ? "text-link" : "button button-" + tone;
  const label = cta.label || settings.evaluationLabel;
  const family = href === "#primer-paso" ? { "data-family-link": "" } : {};
  if (href.startsWith("#")) return <a className={className} href={href} {...family}>{label}</a>;
  if (isExternalHref(href) || !href.startsWith("/")) return <a className={className} href={href} rel="noopener" target="_blank">{label}</a>;
  return <Link className={className} href={href}>{label}</Link>;
}
