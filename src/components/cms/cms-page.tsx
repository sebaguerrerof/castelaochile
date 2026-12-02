import Image from "next/image";
import { ResponsiveImg } from "@/components/shared/responsive-img";
import Link from "next/link";
import { ArrowUpRight, Check, LockKeyhole } from "lucide-react";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/shared/section-heading";
import { ContactActions } from "@/components/shared/contact-actions";
import { CmsCta } from "@/components/cms/cms-cta";
import { JsonLd } from "@/components/cms/json-ld";
import { AudienceTabs } from "@/components/cms/blocks/audience-tabs";
import { CardList } from "@/components/cms/blocks/card-list";
import { FaqList } from "@/components/cms/blocks/faq-list";
import { Hero } from "@/components/cms/blocks/hero";
import { BoxCards, PlainList, RowsList } from "@/components/cms/blocks/list-layouts";
import { ProgramCards } from "@/components/cms/blocks/program-cards";
import { Paragraphs, ServiceList } from "@/components/cms/blocks/service-list";
import { TextImage } from "@/components/cms/blocks/text-image";
import { WarningBlock } from "@/components/cms/blocks/warning-block";
import { Lines, ProseBlocks } from "@/components/cms/prose-blocks";
import { ContactForm } from "@/components/contact/contact-form";
import { isContactIntakeEnabled, runtimeConfig } from "@/lib/runtime-config";
import { getContactActions, phoneHref, whatsappHref } from "@/lib/contact-links";
import { getCmsNavigation, getCmsPage, getSiteSettings, listProfessionals, settingsContact } from "@/lib/cms/repository";
import { createPageMetadata } from "@/lib/page-metadata";
import { siteConfig } from "@/config/site";
import { formatContactNumber } from "@/lib/format-contact-number";
import type { BlockData, CmsBlock, SiteSettings } from "@/lib/cms/schemas";
import type { CmsPage } from "@/lib/cms/repository";
import type { ProfessionalRow } from "@/types/cms";

export { JsonLd } from "@/components/cms/json-ld";

export function ProfessionalIdentity({ person, className = "" }: { person: ProfessionalRow; className?: string }) {
  const initials = person.full_name.replace(/^(dra?|lic)\.?\s+/i, "").split(/\s+/).slice(0, 2).map((part) => part[0]).join("");
  return <div className={"professional-identity " + className}>
    {person.profile_image_url ? <Image alt={person.profile_image_alt} className="professional-identity__image" fill sizes="(max-width: 767px) 100vw, 35vw" src={person.profile_image_url} unoptimized /> : <div aria-hidden="true" className="professional-identity__initials"><span>{initials}</span><span className="professional-identity__line" /></div>}
  </div>;
}

/** Team cards with photo (the /equipo page keeps this look). */
export function TeamGrid({ professionals, preview = false, headingLevel = 3, profileLabel }: { professionals: ProfessionalRow[]; preview?: boolean; headingLevel?: 2 | 3; profileLabel?: string }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const href = (person: ProfessionalRow) => preview ? `/admin/vista-previa/equipo/${person.id}` : "/equipo/" + person.slug;
  return <div className="cms-team-grid" data-count={professionals.length}>{professionals.map((person) => <article className="cms-team-card" key={person.id}>
    <ProfessionalIdentity person={person} />
    <div className="cms-team-card__body"><p className="eyebrow">{person.role}</p><Heading>{person.full_name}</Heading>
      {person.credentials.length > 0 && <ul className="cms-team-card__credentials">{person.credentials.map((credential) => <li key={credential}>{credential}</li>)}</ul>}
      {person.short_bio && <p className="cms-team-card__bio">{person.short_bio}</p>}
      <Link className="public-text-link" href={href(person)}>{profileLabel || "Conocer perfil"}<ArrowUpRight size={18} /></Link>
    </div>
  </article>)}</div>;
}

type RenderContext = { settings: SiteSettings; professionals: ProfessionalRow[]; preview: boolean; home: boolean; first: boolean; solidHero: boolean };
type Tone = NonNullable<BlockData<"rich_text">["tone"]>;
const defaultTones: Partial<Record<CmsBlock["section_type"], Tone>> = { principles: "soft", stats: "soft", pricing: "soft" };
const toneOf = (block: CmsBlock): Tone => (block.section_type !== "hero" ? block.data.tone : undefined) ?? defaultTones[block.section_type] ?? "white";

const Title = ({ data }: { data: { title: string; showTitle: boolean } }) => data.showTitle ? <h2><Lines text={data.title} /></h2> : null;
const Description = ({ text }: { text: string }) => text ? <p><Lines text={text} /></p> : null;

/** Blocks written with the design's own markup and class names. Returns null for blocks that keep the previous look. */
function ProposalBlock({ block, context }: { block: CmsBlock; context: RenderContext }): React.ReactNode {
  const { settings, professionals, home, first, solidHero } = context;
  const id = (name: string) => home ? name : undefined;
  switch (block.section_type) {
    case "rich_text": {
      const { data } = block;
      if (data.layout === "intro") return <section className="intro wrap section" id={id("instituto")}><Title data={data} /><div><ProseBlocks firstParagraphClass="statement" html={data.html} />{data.cta && <CmsCta cta={data.cta} settings={settings} />}</div></section>;
      if (data.layout === "statement") return <section className="family section" id={id("familia")}><div className="wrap"><Title data={data} /><ProseBlocks html={data.html} />{data.cta && <CmsCta cta={data.cta} settings={settings} tone="peach" />}</div></section>;
      const tinted = toneOf(block) === "sky" || data.layout === "promo";
      return <section className={(data.layout === "promo" ? "online-promo" : "content-section" + (first && !solidHero ? " page-intro" : "")) + (tinted ? " tinted-section" : "")}><div className="wrap content-grid"><Title data={data} /><div className="prose"><ProseBlocks cta={data.cta ? <CmsCta cta={data.cta} settings={settings} /> : undefined} html={data.html} />{data.secondaryCta && <CmsCta cta={data.secondaryCta} settings={settings} tone="link" />}</div></div></section>;
    }
    case "text_image": return <TextImage anchor={undefined} data={block.data} settings={settings} />;
    case "feature_cards": {
      const { data } = block;
      const layout = data.layout ?? (data.items.every((item) => item.href) ? "links" : "services");
      if (layout === "programs") return <section className="programs section" id={id("tratamientos")}><div className="wrap"><div className="center-heading"><Title data={data} /><Description text={data.description} /></div><ProgramCards items={data.items} /></div></section>;
      if (layout === "services") return <section className="service-section section"><div className="wrap"><Title data={data} /><ServiceList items={data.items} /></div></section>;
      if (layout === "rows") return <section className="service-section section"><div className="wrap"><Title data={data} /><RowsList items={data.items} />{(data.description || data.cta) && <div className="prose section-end"><Paragraphs text={data.description} />{data.cta && <p><CmsCta cta={data.cta} settings={settings} /></p>}</div>}</div></section>;
      if (layout === "list") return <section className="service-section section"><div className="wrap content-grid"><Title data={data} /><PlainList items={data.items} /></div></section>;
      if (layout === "boxes") return <div className="paired-content wrap section"><BoxCards items={data.items} /></div>;
      if (layout === "tabs") return <section className="first-step section" id={id("primer-paso")}><div className="wrap step-grid"><div><Title data={data} /><Description text={data.description} /></div><AudienceTabs items={data.items} label={data.title} linkLabel={data.items.find((item) => item.linkLabel)?.linkLabel || "Iniciar una conversación"} messages={data.items.map((item) => item.message ?? "")} whatsapp={whatsappHref(settings.whatsapp)} /></div></section>;
      return null;
    }
    case "faq": {
      const { data } = block;
      const rows = data.items.filter((item) => item.is_enabled);
      const jsonLd = <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: rows.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) }} />;
      if (data.layout === "search") return <><section className="faq-page wrap section"><FaqList emptyText={data.emptyText} searchLabel={data.searchLabel} searchPlaceholder={data.searchPlaceholder} aside={<><Title data={data} /><Description text={data.description} />{data.cta && <CmsCta cta={data.cta} settings={settings} tone="link" />}</>} rows={rows} searchable /></section>{jsonLd}</>;
      return <><section className="faq wrap section"><div><Title data={data} /><Description text={data.description} /></div><FaqList rows={rows} /></section>{jsonLd}</>;
    }
    case "team_preview": {
      const { data } = block;
      if (data.layout !== "columns") return null;
      const people = data.items?.length ? data.items.map((item) => ({ key: item.title, name: item.title, role: item.subtitle ?? "", bio: item.description })) : professionals.filter((person) => !data.featuredOnly || person.is_featured).map((person) => ({ key: person.id, name: person.full_name, role: person.role, bio: person.short_bio ?? "" }));
      return <section className="team wrap section" id={id("equipo")}><div className="center-heading"><Title data={data} /><Description text={data.description} /></div><div className="people">{people.map((person) => <article key={person.key}><h3>{person.name}</h3>{person.role && <p>{person.role}</p>}{person.bio && <span>{person.bio}</span>}</article>)}</div><Link className="text-link team-more" href={data.linkHref || "/equipo"}>{data.linkLabel || "Conocer al equipo y su formación"}</Link></section>;
    }
    case "gallery": {
      const { data } = block;
      if (data.images.length !== 1) return null;
      const [image] = data.images;
      return <section className={"arrival-section" + (toneOf(block) === "sky" ? " tinted-section" : "")}><div className="wrap content-grid"><Title data={data} /><figure><ResponsiveImg alt={image.alt} sizes="(max-width: 760px) 100vw, 55vw" src={image.src} />{image.caption && <figcaption>{image.caption}</figcaption>}</figure></div></section>;
    }
    case "cta": {
      const { data } = block;
      const phone = settings.phone || settings.whatsapp;
      return <section className="contact section" id={id("contacto")}><div className="wrap"><Title data={data} /><Description text={data.description} /><CmsCta cta={data.primaryCta} settings={settings} tone="peach" />{data.secondaryCta && <> <CmsCta cta={data.secondaryCta} settings={settings} tone="white" /></>}{data.showPhone && phone && <a className="contact-phone" href={phoneHref(phone) ?? undefined}>{formatContactNumber(phone)}</a>}</div></section>;
    }
    default: return null;
  }
}

/** Blocks that are not part of the approved design keep their previous markup. */
function LegacyBlock({ block, context }: { block: CmsBlock; context: RenderContext }) {
  const { settings, professionals } = context;
  const tone = toneOf(block);
  if (block.section_type === "hero") return null;
  if (block.section_type === "warning") return <WarningBlock data={block.data} />;
  const classes = "cms-section cms-section--" + block.section_type + " cms-section--tone-" + tone + (block.data.showTitle ? "" : " cms-section--untitled");
  const heading = <SectionHeading className="cms-section-heading" description={block.data.description} showTitle={block.data.showTitle} subtitle={block.data.subtitle} title={block.data.title} />;
  let content: React.ReactNode = null;
  switch (block.section_type) {
    case "feature_cards": content = <CardList block={block} />; break;
    case "principles": case "steps": content = <CardList block={block} />; break;
    case "stats": content = <dl className="cms-stats" data-count={block.data.items.length}>{block.data.items.map((item, index) => <div key={index}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>; break;
    case "pricing": content = <div className="cms-pricing" data-count={block.data.items.length}>{block.data.items.map((item, index) => <article className="cms-price-card" key={index}><div><p className="eyebrow">{item.title}</p><h3><span>{new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 }).format(item.price)}</span> <span className="cms-price-card__currency">CLP</span></h3>{item.unit && <p className="cms-price-card__unit">{item.unit}</p>}</div>{item.note && <p className="cms-price-card__note"><Check aria-hidden="true" size={18} />{item.note}</p>}</article>)}</div>; break;
    case "team_preview": content = <><TeamGrid profileLabel={block.data.profileLabel} headingLevel={block.data.showTitle ? 3 : 2} preview={context.preview} professionals={professionals.filter((person) => !block.data.featuredOnly || person.is_featured)} />{block.data.featuredOnly && <Link className="public-text-link cms-team-link" href="/equipo">Ver todo el equipo</Link>}</>; break;
    case "gallery": content = <div className="cms-gallery">{block.data.images.map((image, index) => <figure key={index}><Image alt={image.alt} height={600} sizes="(max-width: 767px) 100vw, 33vw" src={image.src} unoptimized={image.src.startsWith("/api/")} width={800} /><figcaption>{image.caption ?? image.alt}</figcaption></figure>)}</div>; break;
    case "contact": {
      const enabled = isContactIntakeEnabled();
      content = <div className="cms-contact"><div className="cms-contact__channels"><ContactActions actions={getContactActions(settingsContact(settings))} />{settings.whatsapp && <p className="cms-contact__number">WhatsApp: {formatContactNumber(settings.whatsapp)}</p>}{settings.streetAddress && <p>{settings.streetAddress}</p>}{settings.email && <a className="public-text-link" href={"mailto:" + settings.email}>{settings.email}<ArrowUpRight size={16} /></a>}</div>
        {enabled ? <ContactForm consentLabel={runtimeConfig.contactPrivacyConsentLabel ?? null} enabled privacyPolicyUrl={runtimeConfig.contactPrivacyPolicyUrl ?? null} /> : <aside className="cms-contact__privacy"><LockKeyhole aria-hidden="true" size={26} /><h3>Tu privacidad importa</h3><p>Al contactarnos, comparte solo información general. Los antecedentes de salud se conversan durante una evaluación profesional.</p></aside>}
      </div>;
      break;
    }
    default: content = null;
  }
  return <div className="cms-page" style={{ display: "contents" }}><Section className={classes} data-placement="stacked"><>{heading}<div className="cms-section-content">{content}</div></></Section></div>;
}

// Exhaustive typed registry: CMS edits use the same rendering in public and private preview.
export const sectionRegistry = Object.freeze(["hero", "rich_text", "text_image", "feature_cards", "principles", "steps", "stats", "pricing", "cta", "warning", "faq", "team_preview", "gallery", "contact"] as const);

export async function CmsPageView({ page, preview = false, previewLinks = {} }: { page: CmsPage; preview?: boolean; previewLinks?: Record<string, string> }) {
  const [originalSettings, allProfessionals, navigation] = await Promise.all([getSiteSettings(preview), listProfessionals(preview), getCmsNavigation()]);
  const settings = { ...originalSettings, evaluationUrl: previewLinks[originalSettings.evaluationUrl] ?? originalSettings.evaluationUrl };
  const professionals = preview ? allProfessionals.filter(person => person.status !== "archived" && (person.status === "published" || person.draft_updated_at)) : allProfessionals;
  const sections = preview ? mapPreviewLinks(page.sections, previewLinks) as CmsBlock[] : page.sections;
  const firstContentId = sections.find((block) => block.section_type !== "hero")?.id;
  const home = page.path === "/";
  const solidHero = !sections.some((block) => block.section_type === "hero" && block.data.image);
  const segments = page.path.split("/").filter(Boolean);
  const parents = segments.slice(0, -1).map((_, index) => "/" + segments.slice(0, index + 1).join("/")).map((href) => navigation.find((item) => item.href === href)).filter((item): item is NonNullable<typeof item> => !!item).map((item) => ({ label: item.label, href: previewLinks[item.href] ?? item.href }));
  return <div className="proposal-page" data-page={page.slug}>{sections.map((block) => {
    if (block.section_type === "hero") return <Hero data={block.data} key={block.id} page={page} parents={parents} settings={settings} />;
    const context = { settings, professionals, preview, home, first: block.id === firstContentId, solidHero };
    return <ProposalBlockOrLegacy block={block} context={context} key={block.id} />;
  })}</div>;
}

function ProposalBlockOrLegacy({ block, context }: { block: CmsBlock; context: RenderContext }) {
  const proposal = ProposalBlock({ block, context });
  return proposal ?? <LegacyBlock block={block} context={context} />;
}

export async function CmsRoute({ slug, requestedPath }: { slug: string; requestedPath?: string }) {
  const page = await getCmsPage(slug);
  if (!page) notFound();
  if (requestedPath && page.path !== requestedPath) permanentRedirect(page.path);
  return <CmsPageView page={page} />;
}
export async function cmsMetadata(slug: string): Promise<Metadata> {
  const page = await getCmsPage(slug);
  return cmsPageMetadata(page);
}
export function cmsPageMetadata(page: CmsPage | null): Metadata {
  if (!page) return { title: "Página no disponible", robots: { index: false, follow: false } };
  const hero = page.sections.find((block) => block.section_type === "hero");
  const title = page.seo_title || page.title;
  const description = page.seo_description || hero?.data.description || siteConfig.description;
  const metadata = createPageMetadata({ title, description, path: page.path });
  return { ...metadata, openGraph: { ...metadata.openGraph, ...(page.og_image_url ? { images: [page.og_image_url] } : {}) } };
}

function mapPreviewLinks(value: unknown, links: Record<string, string>): unknown {
  if (Array.isArray(value)) return value.map(item => mapPreviewLinks(item, links));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, key === "href" && typeof item === "string" ? links[item] ?? item : mapPreviewLinks(item, links)]));
  return value;
}
