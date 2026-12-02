import { CmsCta } from "@/components/cms/cms-cta";
import { ResponsiveImg } from "@/components/shared/responsive-img";
import { Lines, ProseBlocks } from "@/components/cms/prose-blocks";
import { sanitizeBlogHtml } from "@/lib/blog/content";
import type { BlockData, SiteSettings } from "@/lib/cms/schemas";

/**
 * Text and a photograph. "programme" alternates the photo side by itself (as the design does),
 * "care" puts a captioned photo beside a check list, and "contact" shows the address with a photo.
 */
export function TextImage({ data, settings, anchor }: { data: BlockData<"text_image">; settings: SiteSettings; anchor?: string }) {
  const { image } = data;
  const title = data.showTitle ? <Lines text={data.title} /> : null;
  if (data.layout === "care") {
    return <section aria-labelledby="care-title" className="care wrap section" id={anchor}>
      <figure><ResponsiveImg alt={image.alt} sizes="(max-width: 760px) 100vw, 45vw" src={image.src} />{image.caption && <figcaption>{image.caption}</figcaption>}</figure>
      <div>{title && <h2 id="care-title">{title}</h2>}<ProseBlocks html={data.html} listClass="care-list" />{data.cta && <CmsCta cta={data.cta} settings={settings} />}</div>
    </section>;
  }
  if (data.layout === "contact") {
    const lines = Array.from(sanitizeBlogHtml(data.html).matchAll(/<p>([\s\S]*?)<\/p>/g)).map((match) => match[1].replace(/<[^>]+>/g, "").trim()).filter(Boolean);
    const phone = lines.find((line) => /^llamar/i.test(line));
    const email = lines.find((line) => line.includes("@"));
    const address = lines.filter((line) => line !== phone && line !== email);
    const digits = phone?.replace(/[^\d+]/g, "") ?? "";
    return <section className="contact-options wrap section" id={anchor}>
      <div>{title && <h2>{title}</h2>}<address>{address.map((line, index) => <span key={index} style={{ display: "contents" }}>{index > 0 && <br />}{line}</span>)}</address>
        {data.cta && <CmsCta cta={data.cta} settings={settings} />}
        {phone && <a className="contact-option-link" href={"tel:" + digits}>{phone}</a>}
        {email && <a className="contact-option-link" href={"mailto:" + email}>{email}</a>}</div>
      <figure><ResponsiveImg alt={image.alt} sizes="(max-width: 760px) 100vw, 45vw" src={image.src} />{image.caption && <figcaption>{image.caption}</figcaption>}</figure>
    </section>;
  }
  return <section className="programme-section wrap" id={anchor}>
    <div className="programme-copy">{title && <h2>{title}</h2>}<div className="prose"><ProseBlocks cta={data.cta ? <CmsCta cta={data.cta} settings={settings} /> : undefined} html={data.html} /></div></div>
    <ResponsiveImg alt={image.alt} sizes="(max-width: 760px) 86vw, 45vw" src={image.src} />
  </section>;
}
