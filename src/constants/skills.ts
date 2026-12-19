import {
  ASTRO,
  CSS,
  EXPRESS,
  GIT,
  GITHUB,
  HTML,
  JAVASCRIPT,
  JQUERY,
  LARAVEL,
  LESS,
  MARIADB,
  MONGODB,
  MYSQL,
  NEXT,
  NODE,
  PHP,
  POSTGRESQL,
  REACT,
  SASS,
  SEQUELIZE,
  TAILWIND,
  TYPESCRIPT,
  VERCEL,
  VITE,
  type Technology,
} from "./technologies";

export const skillCategories = ["frontend", "backend", "database", "tools"] as const;

export type SkillCategory = (typeof skillCategories)[number];

export interface Skill {
  name: Technology;
  categories: SkillCategory[];
}

export const skills: Skill[] = [
  { name: HTML, categories: ["frontend"] },
  { name: CSS, categories: ["frontend"] },
  { name: SASS, categories: ["frontend"] },
  { name: LESS, categories: ["frontend"] },
  { name: TAILWIND, categories: ["frontend"] },
  { name: JAVASCRIPT, categories: ["frontend", "backend"] },
  { name: TYPESCRIPT, categories: ["frontend", "backend"] },
  { name: JQUERY, categories: ["frontend"] },
  { name: PHP, categories: ["backend"] },
  { name: NODE, categories: ["backend"] },
  { name: REACT, categories: ["frontend"] },
  { name: NEXT, categories: ["frontend", "backend"] },
  { name: ASTRO, categories: ["frontend"] },
  { name: LARAVEL, categories: ["backend"] },
  { name: EXPRESS, categories: ["backend"] },
  { name: SEQUELIZE, categories: ["backend", "database"] },
  { name: MONGODB, categories: ["database"] },
  { name: MARIADB, categories: ["database"] },
  { name: MYSQL, categories: ["database"] },
  { name: POSTGRESQL, categories: ["database"] },
  { name: GIT, categories: ["tools"] },
  { name: GITHUB, categories: ["tools"] },
  { name: VERCEL, categories: ["tools"] },
  { name: VITE, categories: ["tools"] },
];
