export type Colorway = {
  id?: string;
  name: string;
  hex: string;
};

export type CatalogImage = {
  id?: string;
  src: string;
  alt: string;
  position?: string;
  colorId?: string | null;
  color?: string | null;
};

export type Product = {
  id: string;
  slug: string;
  sku: string;
  name: string;
  priceFils: number | null;
  compareAtFils?: number;
  collection: "casual-elegance" | "evening-occasions" | "bespoke-designs";
  fabric: string;
  description: string;
  colors: Colorway[];
  sizes?: string[];
  lengths?: number[];
  stock?: { color: string; size: string; available: number }[];
  images: CatalogImage[];
  isNew?: boolean;
  isBestseller?: boolean;
  placeholder: boolean;
};

export const collections = [
  {
    slug: "casual-elegance",
    name: "Casual Elegance",
    description: "Practical, comfortable, and effortlessly chic for your everyday wear.",
    image: "/media/yasmin-1.jpg",
    position: "center top",
  },
  {
    slug: "evening-occasions",
    name: "Evening & Occasions",
    description: "Luxurious designs and exquisite embroidery to make you shine on your special nights.",
    image: "/media/zahra-1.jpg",
    position: "center",
  },
  {
    slug: "bespoke-designs",
    name: "Bespoke Designs",
    description: "Design your own Abaya, and let our master tailors turn your vision into reality.",
    image: "",
    position: "center",
  },
] as const;

/** Local house catalog used when the API is offline. */
export const products: Product[] = [
  {
    id: "zahra-button",
    slug: "zahra-button-abaya",
    sku: "PR-ZAHRA",
    name: "Zahra Button Abaya",
    priceFils: null,
    collection: "evening-occasions",
    fabric: "Nida",
    description:
      "A black floral jacquard abaya with two rows of gold buttons and a matching cuff. Cut for evening, with a sheila in the same cloth.",
    colors: [{ name: "Black", hex: "#161616" }],
    images: [
      { src: "/media/zahra-1.jpg", alt: "Zahra Button Abaya", position: "center top" },
      { src: "/media/zahra-2.jpg", alt: "", position: "center" },
      { src: "/media/zahra-3.jpg", alt: "", position: "center" },
      { src: "/media/zahra-4.jpg", alt: "", position: "center" },
      { src: "/media/zahra-5.jpg", alt: "", position: "center" },
    ],
    isBestseller: true,
    placeholder: false,
  },
  {
    id: "lina-piped",
    slug: "lina-piped-abaya",
    sku: "PR-LINA",
    name: "Lina Piped Abaya",
    priceFils: null,
    collection: "evening-occasions",
    fabric: "Nida",
    description:
      "A black textured abaya traced in white piping along the neck, front, and cuff, closed with a single ornamental button.",
    colors: [{ name: "Black", hex: "#161616" }],
    images: [
      { src: "/media/lina-1.jpg", alt: "Lina Piped Abaya", position: "center top" },
      { src: "/media/lina-2.jpg", alt: "", position: "center" },
      { src: "/media/lina-3.jpg", alt: "", position: "center" },
    ],
    isBestseller: true,
    placeholder: false,
  },
  {
    id: "hala-bead",
    slug: "hala-bead-abaya",
    sku: "PR-HALA",
    name: "Hala Bead Abaya",
    priceFils: null,
    collection: "evening-occasions",
    fabric: "Nida",
    description:
      "A black floral abaya finished with a beaded front edge and beaded cuffs, worn with a sheer sheila.",
    colors: [{ name: "Black", hex: "#161616" }],
    images: [
      { src: "/media/hala-1.jpg", alt: "Hala Bead Abaya", position: "center top" },
      { src: "/media/hala-2.jpg", alt: "", position: "center" },
      { src: "/media/hala-3.jpg", alt: "", position: "center" },
    ],
    isNew: true,
    placeholder: false,
  },
  {
    id: "yasmin-column",
    slug: "yasmin-column-abaya",
    sku: "PR-YASMIN",
    name: "Yasmin Column Abaya",
    priceFils: null,
    collection: "casual-elegance",
    fabric: "Silk blend",
    description:
      "An olive satin column with a quiet front opening and a small jewel at each cuff. A day piece with an evening hand.",
    colors: [{ name: "Olive", hex: "#5e6554" }],
    images: [
      { src: "/media/yasmin-1.jpg", alt: "Yasmin Column Abaya", position: "center top" },
      { src: "/media/yasmin-2.jpg", alt: "", position: "center" },
      { src: "/media/yasmin-3.jpg", alt: "", position: "center" },
      { src: "/media/yasmin-4.jpg", alt: "", position: "center" },
    ],
    isNew: true,
    placeholder: false,
  },
];

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function productsInCollection(slug: string) {
  return products.filter((product) => product.collection === slug);
}

export const bestSellers = products.filter((product) => product.isBestseller);
export const newArrivals = products.filter((product) => product.isNew);

export function searchProducts(query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return products;
  return products.filter((product) =>
    [product.name, product.sku, product.fabric, product.description, product.collection]
      .join(" ")
      .toLowerCase()
      .includes(needle),
  );
}
