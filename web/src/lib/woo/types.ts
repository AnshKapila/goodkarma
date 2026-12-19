// Shapes shared by server code and client components.
// Server modules normalise WooCommerce responses into these, so the rest of
// the app never depends on raw WooCommerce field names.

export type ProductImage = {
  src: string;
  alt: string;
};

export type ProductAttribute = {
  name: string;
  options: string[];
  /** True when shoppers must pick a value (attribute is used for variations). */
  variation: boolean;
};

export type ProductVariation = {
  id: number;
  /** Attribute name → chosen option, e.g. { Color: "Madder Rose", Size: "M" }. */
  attributes: Record<string, string>;
  price: string;
  regularPrice: string;
  onSale: boolean;
  inStock: boolean;
  image: ProductImage | null;
};

export type ProductSummary = {
  id: number;
  slug: string;
  name: string;
  type: "simple" | "variable" | string;
  price: string;
  regularPrice: string;
  onSale: boolean;
  inStock: boolean;
  image: ProductImage | null;
  /** Second product photo, cross-faded in when a product card is hovered. */
  hoverImage: ProductImage | null;
  /** First colour option, shown under the name on product cards. */
  colorLabel: string | null;
  categories: { id: number; slug: string; name: string }[];
};

export type Product = ProductSummary & {
  description: string;
  shortDescription: string;
  images: ProductImage[];
  attributes: ProductAttribute[];
  variations: ProductVariation[];
};

export type Category = {
  id: number;
  slug: string;
  name: string;
  count: number;
};

export type CartItem = {
  key: string;
  productId: number;
  name: string;
  slug: string | null;
  quantity: number;
  maxQuantity: number;
  /** Price per unit in minor units (paise). */
  unitPrice: number;
  /** Line total in minor units (paise). */
  lineTotal: number;
  image: string | null;
  variation: { attribute: string; value: string }[];
};

export type Cart = {
  items: CartItem[];
  itemsCount: number;
  /** Totals in minor units (paise). */
  subtotal: number;
  shipping: number | null;
  discount: number;
  total: number;
  currencyMinorUnit: number;
  needsShipping: boolean;
  paymentMethods: string[];
};

export const EMPTY_CART: Cart = {
  items: [],
  itemsCount: 0,
  subtotal: 0,
  shipping: null,
  discount: 0,
  total: 0,
  currencyMinorUnit: 2,
  needsShipping: false,
  paymentMethods: [],
};
