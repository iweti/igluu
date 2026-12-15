import type { ImageMetadata } from "astro";
import barbearia from "../assets/barbearia.webp";
import estetica from "../assets/estetica.webp";

export const categories = {
  barbearia: { name: "Barbearia", filter: "Barbearias" },
  salao: { name: "Salão de beleza", filter: "Salões de beleza" },
  estetica: { name: "Estética", filter: "Estética" },
} as const;

type Category = keyof typeof categories;

type Business = {
  slug: string;
  name: string;
  categories: Category[];
  location: string;
  image: ImageMetadata;
  summary: string;
};

const catalog: Business[] = [
  {
    slug: "studio-aurora",
    name: "Studio Aurora",
    categories: ["barbearia"],
    location: "Centro · São Paulo, SP",
    image: barbearia,
    summary:
      "Cortes clássicos e modernos, barba com toalha quente e design de sobrancelhas.",
  },
  {
    slug: "aurora-jardins",
    name: "Aurora Jardins",
    categories: ["salao", "estetica"],
    location: "Jardins · São Paulo, SP",
    image: estetica,
    summary: "Corte com finalização personalizada e cuidados com a pele.",
  },
];

const site = process.env.IGLUU_DEV_SITE || process.env.SITE;
export const businesses = site ? catalog.filter(({ slug }) => slug === site) : catalog;
if (businesses.length === 0) throw new Error("SITE deve ser studio-aurora ou aurora-jardins.");
