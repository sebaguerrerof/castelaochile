import Link from "next/link";

type CTASectionProps = {
  eyebrow?: string;
  title: string;
  description: string;
  href: string;
  label: string;
};

/** Closing band with the approved design's markup (same as the CMS contact band). */
export function CTASection({ title, description, href, label }: CTASectionProps) {
  return (
    <section className="contact section">
      <div className="wrap">
        <h2>{title}</h2>
        <p>{description}</p>
        <Link className="button button-peach" href={href}>{label}</Link>
      </div>
    </section>
  );
}
