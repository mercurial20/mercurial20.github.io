import type { ImageMetadata } from 'astro';

const byName = (files: Record<string, ImageMetadata>): Record<string, ImageMetadata> => Object.fromEntries(Object.entries(files).map(([path, img]) => [path.match(/([^/]+)\.\w+$/)![1], img]));

/** The editor's drawings cut out of paper. */
export const CUT = byName(import.meta.glob<ImageMetadata>('./assets/cut/*.webp', { import: 'default', eager: true }));
/** The editor's window and dialogs, by language and step: `en-town-plan`. */
export const UI_SHOT = byName(import.meta.glob<ImageMetadata>('./assets/ui/*.webp', { import: 'default', eager: true }));
/** Large pictures of maps made in the editor. */
export const ART = byName(import.meta.glob<ImageMetadata>('./assets/town/*.jpg', { import: 'default', eager: true }));
export const WORLD = byName(import.meta.glob<ImageMetadata>('./assets/worlds/*.webp', { import: 'default', eager: true }));
export const PEOPLE = byName(import.meta.glob<ImageMetadata>('./assets/peoples/*.webp', { import: 'default', eager: true }));
export const STYLE = byName(import.meta.glob<ImageMetadata>('./assets/styles/*.webp', { import: 'default', eager: true }));
export const FOGGED = byName(import.meta.glob<ImageMetadata>('./assets/fog/*-*.webp', { import: 'default', eager: true }));
export const SCREEN = byName(import.meta.glob<ImageMetadata>('./assets/screens/*.jpg', { import: 'default', eager: true }));
export const EARTH = byName(import.meta.glob<ImageMetadata>('./assets/earth/{europe,drowned}.webp', { import: 'default', eager: true }));
