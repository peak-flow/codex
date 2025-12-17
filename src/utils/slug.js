import { nanoid } from 'nanoid';
import { documentDb } from '../services/database.js';

// Generate a URL-safe slug from text
export function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 50);
}

// Generate a unique slug for a document
export function generateSlug(title) {
  const base = slugify(title);

  // If title produces a valid slug, try to use it
  if (base && base.length >= 2) {
    if (!documentDb.slugExists(base)) {
      return base;
    }
    // Add a short suffix if slug exists
    const withSuffix = `${base}-${nanoid(6)}`;
    return withSuffix;
  }

  // Fallback to nanoid for empty/invalid titles
  return nanoid(10);
}
