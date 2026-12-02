import { z } from "zod";
import { isCmsPath, legacyNavigationGroups } from "./routing.ts";

const text = z.string().trim().max(5000);
const title = z.string().trim().min(1).max(200);
export const statusSchema = z.enum(["draft", "published", "archived"]);
export const cmsPathSchema = z.string().refine(isCmsPath, "Usa una ruta pública válida; las rutas de los módulos privados están reservadas.");
export const pageCreateSchema = z.object({ title, path: cmsPathSchema }).strict();
export const safeHref = z.string().trim().max(1000).refine((value) => /^\/(?!\/)[a-zA-Z0-9/_?#=&%.:-]*$/.test(value) || /^#[a-z][a-z0-9-]*$/.test(value) || /^https:\/\/[^\s<>"\\]+$/.test(value), "Usa una ruta interna o URL https segura.");
export const mediaSrcSchema = z.string().refine((value) => /^\/images\/[a-zA-Z0-9._/-]+$/.test(value) || /^\/api\/public\/media\/content\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9._-]+$/.test(value), "Selecciona una imagen de la biblioteca o carga una fotografía.");
const image = z.object({ src: mediaSrcSchema, alt: z.string().trim().min(1).max(200), caption: z.string().trim().max(200).optional() }).strict();
const cta = z.object({ label: title, target: z.enum(["evaluation", "whatsapp", "custom"]), href: safeHref.optional() }).strict().refine((value) => value.target !== "custom" || !!value.href, "El CTA personalizado necesita un destino.");
/** Background of a block and the alternative presentations each block type offers (labels live in layouts.ts). */
export const blockTones = ["white", "soft", "sky", "blue"] as const;
export const itemTones = ["sky", "soft", "blue", "orange"] as const;
export const blockLayoutValues = {
  rich_text: ["split", "stacked", "intro", "statement", "promo"],
  text_image: ["programme", "care", "contact", "image-right", "image-left"],
  feature_cards: ["services", "programs", "tabs", "links", "rows", "boxes", "list"],
  faq: ["split", "search"],
  team_preview: ["cards", "columns"],
} as const;
const base = { title, subtitle: z.string().trim().max(500).default(""), showTitle: z.boolean().default(true), description: text.default(""), tone: z.enum(blockTones).optional() };
const layoutOf = <T extends readonly [string, ...string[]]>(values: T) => z.enum(values).optional();
const item = z.object({ title, subtitle: z.string().trim().max(500).optional(), description: text.default(""), href: z.union([safeHref, z.literal("")]).optional(), linkLabel: z.string().max(200).optional(), image: image.optional(), tone: z.enum(itemTones).optional(), caption: z.string().trim().max(200).optional(), message: z.string().trim().max(300).optional() }).strict();
const cards = z.object({ ...base, items: z.array(item).min(1).max(30) }).strict();
const featureCards = z.object({ ...base, layout: layoutOf(blockLayoutValues.feature_cards), cta: cta.optional(), items: z.array(item).min(1).max(30) }).strict();
export const blockSchemas = {
  hero: z.object({ ...base, showTitle: z.literal(true).default(true), eyebrow: text.default(""), image: image.optional(), primaryCta: cta.optional(), secondaryCta: cta.optional(), scrollLabel: z.string().trim().max(120).optional(), variant: z.enum(["blue", "mist", "warm"]).default("blue") }).strict(),
  rich_text: z.object({ ...base, layout: layoutOf(blockLayoutValues.rich_text), html: z.string().max(50000), cta: cta.optional(), secondaryCta: cta.optional() }).strict(),
  text_image: z.object({ ...base, layout: layoutOf(blockLayoutValues.text_image), html: z.string().max(50000), image, cta: cta.optional() }).strict(),
  feature_cards: featureCards,
  principles: cards,
  steps: cards,
  stats: z.object({ ...base, items: z.array(z.object({ value: title, label: title }).strict()).min(1).max(12) }).strict(),
  pricing: z.object({ ...base, items: z.array(z.object({ title, price: z.number().int().nonnegative().max(100000000), unit: text, note: text.default("") }).strict()).min(1).max(10) }).strict(),
  cta: z.object({ ...base, primaryCta: cta, secondaryCta: cta.optional(), showPhone: z.boolean().optional() }).strict(),
  warning: z.object(base).strict(),
  faq: z.object({ ...base, layout: layoutOf(blockLayoutValues.faq), cta: cta.optional(), searchLabel: z.string().trim().max(120).optional(), searchPlaceholder: z.string().trim().max(120).optional(), emptyText: z.string().trim().max(300).optional(), items: z.array(z.object({ question: title, answer: text.min(1), category: text.default(""), is_enabled: z.boolean().default(true) }).strict()).min(1).max(80) }).strict(),
  team_preview: z.object({ ...base, layout: layoutOf(blockLayoutValues.team_preview), featuredOnly: z.boolean().default(false), linkLabel: z.string().trim().max(120).optional(), profileLabel: z.string().trim().max(60).optional(), linkHref: z.union([safeHref, z.literal("")]).optional(), items: z.array(item).max(12).optional() }).strict(),
  gallery: z.object({ ...base, images: z.array(image).min(1).max(20) }).strict(),
  contact: z.object(base).strict(),
} as const;
export type BlockType = keyof typeof blockSchemas;
export type BlockData<K extends BlockType> = z.infer<(typeof blockSchemas)[K]>;
export type CmsBlock = { [K in BlockType]: { id: string; section_type: K; data: BlockData<K>; sort_order: number; is_enabled: boolean } }[BlockType];
const sectionBase = { id: z.uuid(), sort_order: z.number().int().min(0).max(100), is_enabled: z.boolean() };
export const blockSchema = z.discriminatedUnion("section_type", [
  z.object({ ...sectionBase, section_type: z.literal("hero"), data: blockSchemas.hero }).strict(),
  z.object({ ...sectionBase, section_type: z.literal("rich_text"), data: blockSchemas.rich_text }).strict(),
  z.object({ ...sectionBase, section_type: z.literal("text_image"), data: blockSchemas.text_image }).strict(),
  z.object({ ...sectionBase, section_type: z.literal("feature_cards"), data: blockSchemas.feature_cards }).strict(),
  z.object({ ...sectionBase, section_type: z.literal("principles"), data: blockSchemas.principles }).strict(),
  z.object({ ...sectionBase, section_type: z.literal("steps"), data: blockSchemas.steps }).strict(),
  z.object({ ...sectionBase, section_type: z.literal("stats"), data: blockSchemas.stats }).strict(),
  z.object({ ...sectionBase, section_type: z.literal("pricing"), data: blockSchemas.pricing }).strict(),
  z.object({ ...sectionBase, section_type: z.literal("cta"), data: blockSchemas.cta }).strict(),
  z.object({ ...sectionBase, section_type: z.literal("warning"), data: blockSchemas.warning }).strict(),
  z.object({ ...sectionBase, section_type: z.literal("faq"), data: blockSchemas.faq }).strict(),
  z.object({ ...sectionBase, section_type: z.literal("team_preview"), data: blockSchemas.team_preview }).strict(),
  z.object({ ...sectionBase, section_type: z.literal("gallery"), data: blockSchemas.gallery }).strict(),
  z.object({ ...sectionBase, section_type: z.literal("contact"), data: blockSchemas.contact }).strict(),
]);
export const pageEditSchema = z.object({
  id: z.uuid(), updated_at: z.iso.datetime({ offset: true }), title, nav_label: title,
  path: cmsPathSchema.optional(), navigation_group: z.string().regex(/^[a-z][a-z0-9-]*$/).max(60).optional(),
  draft_updated_at: z.iso.datetime({ offset: true }).nullable().optional(),
  status: statusSchema, seo_title: z.string().trim().max(70), seo_description: z.string().trim().max(170),
  og_image_url: z.union([mediaSrcSchema, z.literal("")]), show_in_navigation: z.boolean(), navigation_order: z.number().int().min(0).max(100),
  sections: z.array(blockSchema).min(1).max(40),
}).strict().superRefine((page, context) => {
  if (new Set(page.sections.map((section) => section.id)).size !== page.sections.length) context.addIssue({ code: "custom", path: ["sections"], message: "Hay bloques duplicados." });
  const enabled = page.sections.filter((section) => section.is_enabled).sort((a, b) => a.sort_order - b.sort_order);
  if (enabled.filter((section) => section.section_type === "hero").length !== 1 || enabled[0]?.section_type !== "hero") context.addIssue({ code: "custom", path: ["sections"], message: "Debe existir un único Hero activo al inicio." });
});
const optionalUrl = z.union([safeHref, z.literal("")]);
export const professionalSchema = z.object({
  full_name: title, slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(160), role: title,
  credentials: z.array(z.string().trim().min(1).max(200)).max(20), short_bio: z.string().max(500),
  bio: z.string().max(50000), professional_experience: z.string().max(50000), recovery_experience: z.string().max(50000),
  featured_quote: text, media: text, conferences: text,
  profile_image_url: z.union([mediaSrcSchema, z.literal("")]), profile_image_alt: z.string().max(200),
  email: z.union([z.email(), z.literal("")]), phone: z.string().regex(/^(?:\+?\d{7,15})?$/), linkedin_url: optionalUrl, instagram_url: optionalUrl,
  cta_label: z.string().max(200), cta_url: optionalUrl, status: statusSchema,
  is_featured: z.boolean(), sort_order: z.number().int().min(0).max(10000),
  seo_title: z.string().max(70), seo_description: z.string().max(170),
}).strict().refine((value) => !value.profile_image_url || !!value.profile_image_alt.trim(), { path: ["profile_image_alt"], message: "La fotografía necesita texto alternativo." }).refine((value) => !value.cta_label || !!value.cta_url, { path: ["cta_url"], message: "Indica el destino del CTA." });
export type ProfessionalData = z.infer<typeof professionalSchema>;
export const settingsSchema = z.object({
  whatsapp: z.string().regex(/^(?:\+569\d{8})?$/), phone: z.string().regex(/^(?:\+?\d{7,15})?$/), email: z.union([z.email(), z.literal("")]),
  streetAddress: z.string().max(500), city: z.string().max(100), region: z.string().max(100), country: z.string().max(100),
  mapsUrl: optionalUrl, instagram: optionalUrl, facebook: optionalUrl, linkedin: optionalUrl,
  evaluationUrl: safeHref, evaluationLabel: title, footerNotice: text.min(1),
  footerDescription: text.default(""), footerTagline: z.string().max(300).default(""),
  headerContactLabel: z.string().max(60).default("Conversemos"), headerContactUrl: safeHref.default("/contacto"),
  footerAddress: z.string().max(300).default(""), footerAddressTitle: z.string().max(60).default("Encuéntranos"), footerMapLabel: z.string().max(60).default("Ver cómo llegar"),
  footerContactTitle: z.string().max(60).default("Contacto"), footerHomeLabel: z.string().max(60).default("Volver al inicio"),
  breadcrumbHomeLabel: z.string().max(40).default("Inicio"), skipLinkLabel: z.string().max(60).default("Ir al contenido"),
  privacyLabel: z.string().max(100).default("Política de privacidad"), privacyUrl: optionalUrl.default(""),
  navigationGroups: z.array(z.object({ id: z.string().regex(/^[a-z][a-z0-9-]*$/).max(60), label: title }).strict()).min(1).max(12).default(legacyNavigationGroups),
  navigationLinks: z.array(z.object({ label: title, href: safeHref, groupId: z.string().regex(/^[a-z][a-z0-9-]*$/).max(60), enabled: z.boolean() }).strict()).max(30).default([{ label: "Blog", href: "/blog", groupId: "recursos", enabled: true }]),
}).strict().superRefine((settings, context) => {
  const groups = new Set(settings.navigationGroups.map(group => group.id));
  if (groups.size !== settings.navigationGroups.length) context.addIssue({ code: "custom", path: ["navigationGroups"], message: "Los identificadores de grupo deben ser únicos." });
  for (const [index, link] of settings.navigationLinks.entries()) {
    if (!groups.has(link.groupId)) context.addIssue({ code: "custom", path: ["navigationLinks", index], message: "Selecciona un grupo existente." });
    if (/^\/(?:admin|api|auth|pacientes)(?:\/|$)/i.test(link.href)) context.addIssue({ code: "custom", path: ["navigationLinks", index], message: "No incluyas rutas privadas en la navegación pública." });
  }
});
export type SiteSettings = z.infer<typeof settingsSchema>;

export function parsePublicSections(rows: unknown[]): CmsBlock[] {
  return rows.flatMap((row) => { const parsed = blockSchema.safeParse(row); return parsed.success && parsed.data.is_enabled ? [parsed.data] : []; }).sort((a, b) => a.sort_order - b.sort_order);
}
