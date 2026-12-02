import { blockLayoutValues, blockTones } from "./schemas.ts";
import type { BlockType } from "./schemas.ts";

/** Editor labels for the background and the presentation of each block. The renderer reads the same values. */
export const toneLabels: Record<(typeof blockTones)[number], string> = { white: "Blanco", soft: "Gris suave", sky: "Celeste", blue: "Azul" };

export const layoutLabels: Record<string, Record<string, string>> = {
  rich_text: { split: "Título a la izquierda, texto a la derecha", stacked: "Título arriba, texto debajo", intro: "Apertura (frase destacada a la derecha)", statement: "Frase centrada", promo: "Aviso breve sobre fondo celeste" },
  text_image: { programme: "Programa (texto e imagen alternados)", care: "Foto con pie y lista con checks", contact: "Datos de contacto con foto", "image-right": "Imagen a la derecha (antiguo)", "image-left": "Imagen a la izquierda (antiguo)" },
  feature_cards: { services: "Lista de servicios (dos columnas)", programs: "Tarjetas de programas (con foto o color)", tabs: "Pestañas (por ejemplo, Para mí / Para un familiar)", links: "Tarjetas con enlace", rows: "Filas (título a la izquierda, texto a la derecha)", boxes: "Cajas grises lado a lado", list: "Lista simple con líneas (título del bloque a la izquierda)" },
  faq: { split: "Título a la izquierda, preguntas a la derecha", search: "Con buscador" },
  team_preview: { cards: "Tarjetas con foto", columns: "Columnas de nombres" },
};

/** Block types that accept a background (hero and notices keep their own look). */
export const blocksWithTone: readonly BlockType[] = ["rich_text", "principles", "steps", "stats", "pricing", "gallery", "contact"];

export function layoutsFor(type: string): { value: string; label: string }[] {
  const values = (blockLayoutValues as Record<string, readonly string[]>)[type];
  return values ? values.map((value) => ({ value, label: layoutLabels[type]?.[value] ?? value })) : [];
}
