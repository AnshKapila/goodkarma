// Brand dye colours → swatch hex. Colour names come from the WooCommerce
// "Color" attribute; add new dyes here as they're added to the store.
const SWATCHES: Record<string, string> = {
  undyed: "#F5F2ED",
  "madder rose": "#A4777E",
  marigold: "#C98637",
  pomegranate: "#5A6056",
};

export function swatchFor(color: string): string | null {
  return SWATCHES[color.trim().toLowerCase()] ?? null;
}
