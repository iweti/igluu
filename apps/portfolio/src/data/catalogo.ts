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
  description: string;
  services: string[];
  hours: { days: string; schedule: string };
};

export const businesses: Business[] = [
  {
    slug: "studio-aurora",
    name: "Studio Aurora",
    categories: ["barbearia"],
    location: "Centro · São Paulo, SP",
    image: barbearia,
    summary:
      "Cortes clássicos e modernos, barba com toalha quente e design de sobrancelhas.",
    description:
      "Da manutenção do corte à barba com toalha quente, o Studio Aurora reúne serviços para cuidar do visual.",
    services: [
      "Corte de cabelo",
      "Barba & cuidado",
      "Corte + barba",
      "Design de sobrancelhas",
    ],
    hours: { days: "Segunda a sábado", schedule: "Das 9h às 19h" },
  },
  {
    slug: "aurora-jardins",
    name: "Aurora Jardins",
    categories: ["salao", "estetica"],
    location: "Jardins · São Paulo, SP",
    image: estetica,
    summary: "Corte com finalização personalizada e cuidados com a pele.",
    description:
      "Um espaço voltado ao cuidado com o cabelo e a pele, com corte, finalização e serviços de estética.",
    services: ["Corte & finalização", "Limpeza de pele"],
    hours: { days: "Segunda a sábado", schedule: "Das 10h às 18h" },
  },
];
