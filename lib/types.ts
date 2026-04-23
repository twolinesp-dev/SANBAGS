export interface ProductImage {
  id: number;
  category: string;
  title: string;
  desc: string;
  image: string;
}

export interface ParallaxImage {
  id: number;
  image: string;
  alt: string;
}

export interface ImageConfig {
  hero: {
    mainImage: string;
  };
  banners?: {
    id: number;
    image: string;
  }[];
  products: ProductImage[];
  manufacturing: {
    image: string;
  };
  parallax: ParallaxImage[];
  content?: {
    heroTitle1?: string;
    heroTitle2?: string;
    heroDesc?: string;
    aboutTitle?: string;
    aboutDesc?: string;
    manufacturingTitle?: string;
    manufacturingDesc?: string;
    contactTitle?: string;
    contactDesc?: string;
    [key: string]: string | undefined;
  };
  sectionOrder?: string[];
}
