import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Clean slugify string generator
 */
export function slugify(text) {
  if (!text) return "";
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * SEO-friendly slug for Pool: e.g. senayan-aquatic-center-jakarta
 */
export function getPoolSlug(pool) {
  if (!pool) return "";
  if (pool.slug) return pool.slug;
  const nameSlug = slugify(pool.name);
  const citySlug = pool.city ? slugify(pool.city) : "";
  return citySlug && !nameSlug.includes(citySlug) ? `${nameSlug}-${citySlug}` : nameSlug || pool.id;
}

/**
 * SEO-friendly slug for Provider: e.g. tirta-swim-academy-jakarta
 */
export function getProviderSlug(provider) {
  if (!provider) return "";
  if (provider.slug) return provider.slug;
  const nameSlug = slugify(provider.name);
  const citySlug = provider.city ? slugify(provider.city) : "";
  return citySlug && !nameSlug.includes(citySlug) ? `${nameSlug}-${citySlug}` : nameSlug || provider.id;
}

/**
 * Helper to match an item by either its ID, its explicit slug, or its derived SEO slug
 */
export function matchesSlugOrId(item, param) {
  if (!item || !param) return false;
  const p = String(param).toLowerCase().trim();
  if (String(item.id).toLowerCase() === p) return true;
  if (item.slug && String(item.slug).toLowerCase() === p) return true;
  const nameSlug = slugify(item.name);
  const citySlug = item.city ? slugify(item.city) : "";
  const fullSlug = citySlug && !nameSlug.includes(citySlug) ? `${nameSlug}-${citySlug}` : nameSlug;
  return fullSlug === p || nameSlug === p;
}
