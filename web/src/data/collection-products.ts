export interface CollectionProduct {
  slug: string;
  name: string;
  color: string;
  colorHex: string;
  category: string;
  price: string;
  image: string;
  hoverImage?: string;
}

export const COLLECTION_PRODUCTS: CollectionProduct[] = [
  {
    slug: "womens-organic-everyday-brief",
    name: "Women's Organic Everyday Brief",
    color: "Madder Rose",
    colorHex: "#A4777E",
    category: "Women's Underwear",
    price: "₹799",
    image: "/images/products/womens-underwear.jpg",
    hoverImage: "/images/cellulose-breathability.jpg",
  },
  {
    slug: "mens-organic-boxer-brief",
    name: "Men's Organic Boxer Brief",
    color: "Undyed Ecru",
    colorHex: "#F5F2ED",
    category: "Men's Underwear",
    price: "₹899",
    image: "/images/products/mens-underwear.jpg",
    hoverImage: "/images/cotton-hand.png",
  },
  {
    slug: "menstrual-intimate-care-towel",
    name: "Menstrual & Intimate Care Towel",
    color: "Unbleached Cotton",
    colorHex: "#EAE5DC",
    category: "Intimate Hygiene",
    price: "₹599",
    image: "/images/products/menstrual-intimate-towel.jpg",
    hoverImage: "/images/skin-science-card-moisture.jpg",
  },
  {
    slug: "kids-boys-organic-trunk",
    name: "Kids' Boys Organic Trunk",
    color: "Marigold Ochre",
    colorHex: "#C98637",
    category: "Kids · Boys",
    price: "₹549",
    image: "/images/products/kids-boys-underwear.jpg",
    hoverImage: "/images/skin-science-card-construction.jpg",
  },
  {
    slug: "kids-girls-organic-comfort-brief",
    name: "Kids' Girls Organic Comfort Brief",
    color: "Botanical Blush",
    colorHex: "#C59B9F",
    category: "Kids · Girls",
    price: "₹549",
    image: "/images/products/kids-girls-underwear.jpg",
    hoverImage: "/images/skin-science-card-movement.jpg",
  },
];
