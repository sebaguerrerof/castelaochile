import { ResponsiveImg } from "@/components/shared/responsive-img";
import { Breadcrumb } from "@/components/cms/blocks/hero";

const DEFAULT_IMAGE = { src: "/images/instituto-sala-azul.webp", alt: "Interior de una sala del Instituto Castelao" };

type PageHeroProps = { title: string; description?: string; current?: string; image?: { src: string; alt: string } };

/** Opening for pages that are not built from CMS blocks (blog, news, privacy); same markup as the CMS pages. */
export function PageHero({ title, description, current = title, image = DEFAULT_IMAGE }: PageHeroProps) {
  return <>
    <section className="page-hero">
      <div className="wrap page-hero-content"><h1>{title}</h1>{description && <p>{description}</p>}</div>
      
      <ResponsiveImg alt={image.alt} className="page-hero-image" eager preloadImage sizes="100vw" src={image.src} />
      <div className="page-hero-shade" />
    </section>
    <Breadcrumb current={current} />
  </>;
}
