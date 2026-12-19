// Brand dye colours → swatch hex. Colour names come from the WooCommerce
// "Color" attribute; add new dyes here as they're added to the store.
const SWATCHES: Record<string, string> = {
  undyed: "#F5F2ED",
  "undyed ecru": "#F5F2ED",
  "unbleached cotton": "#EAE5DC",
  "madder rose": "#A4777E",
  marigold: "#C98637",
  "marigold ochre": "#C98637",
  "botanical blush": "#C59B9F",
  pomegranate: "#5A6056",
};

export function swatchFor(color: string): string | null {
  return SWATCHES[color.trim().toLowerCase()] ?? null;
}
