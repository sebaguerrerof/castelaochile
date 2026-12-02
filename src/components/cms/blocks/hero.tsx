import Link from "next/link";

import { CmsCta } from "@/components/cms/cms-cta";
import { Lines } from "@/components/cms/prose-blocks";
import { siteConfig } from "@/config/site";
import { heroTitleLines } from "@/lib/cms/presentation";
import type { BlockData, SiteSettings } from "@/lib/cms/schemas";
import type { CmsPage } from "@/lib/cms/repository";

type HeroProps = { data: BlockData<"hero">; settings: SiteSettings; page: CmsPage; parents?: { label: string; href: string }[]; skipLinkTarget?: string };

/** Breadcrumb trail below an inner page's opening band. */
export function Breadcrumb({ current, parents = [], homeLabel = "Inicio" }: { current: string; parents?: { label: string; href: string }[]; homeLabel?: string }) {
  return <nav aria-label="Migas de pan" className="breadcrumbs wrap"><Link href="/">{homeLabel}</Link><span aria-hidden="true">/</span>{parents.map((parent) => <span key={parent.href} style={{ display: "contents" }}><Link href={parent.href}>{parent.label}</Link><span aria-hidden="true">/</span></span>)}<span aria-current="page">{current}</span></nav>;
}

/**
 * Page opening, written with the same markup and class names as the approved design.
 * The home page opens full height with its title in lines (the last highlighted); inner
 * pages use a shorter band, with the breadcrumbs right below it.
 */
export function Hero({ data, settings, page, parents, skipLinkTarget = "#instituto" }: HeroProps) {
  if (page.path === "/") {
    const lines = heroTitleLines(data.title);
    return <section aria-labelledby="hero-title" className="hero" id="inicio">
      {data.image && /* eslint-disable-next-line @next/next/no-img-element */ <img alt={data.image.alt} className="hero-image" fetchPriority="high" src={data.image.src} />}
      <div className="hero-shade" />
      <div className="hero-content wrap">
        <h1 id="hero-title">{lines.map((line, index) => <span key={index}>{line}</span>)}</h1>
        {data.subtitle && <p><Lines text={data.subtitle} /></p>}
        {data.description && <p><Lines text={data.description} /></p>}
        {data.primaryCta && <CmsCta cta={data.primaryCta} settings={settings} tone="peach" />}{data.secondaryCta && <CmsCta cta={data.secondaryCta} settings={settings} tone="white" />}
      </div>
      <div className="hero-bottom wrap"><span>{siteConfig.name}</span><a href={skipLinkTarget}>{data.scrollLabel || "Conoce nuestro acompañamiento"}</a></div>
    </section>;
  }
  return <>
    <section className="page-hero">
      <div className="wrap page-hero-content">
        <h1>{data.title}</h1>
        {data.subtitle && <p><Lines text={data.subtitle} /></p>}
        {data.description && <p><Lines text={data.description} /></p>}
        {(data.primaryCta || data.secondaryCta) && <p>{data.primaryCta && <CmsCta cta={data.primaryCta} settings={settings} tone="peach" />}{data.secondaryCta && <> <CmsCta cta={data.secondaryCta} settings={settings} tone="white" /></>}</p>}
      </div>
      {data.image && <>{/* eslint-disable-next-line @next/next/no-img-element */}<img alt={data.image.alt} className="page-hero-image" fetchPriority="high" src={data.image.src} /><div className="page-hero-shade" /></>}
    </section>
    <Breadcrumb current={data.title} homeLabel={settings.breadcrumbHomeLabel || undefined} parents={parents} />
  </>;
}
