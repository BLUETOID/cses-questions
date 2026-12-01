/**
 * Crisp inline monochrome SVG icons matching CSES's exact UI glyphs
 * (replaces external FontAwesome / Iconses CDN fonts with zero emojis).
 */

export const ICON_MENU = `<svg viewBox="0 0 18 18" width="18" height="18" fill="currentColor" aria-hidden="true">
  <rect x="2" y="3" width="14" height="2" rx="0.5"/>
  <rect x="2" y="8" width="14" height="2" rx="0.5"/>
  <rect x="2" y="13" width="14" height="2" rx="0.5"/>
</svg>`;

export const ICON_CONTRAST = `<svg viewBox="0 0 18 18" width="17" height="17" fill="currentColor" aria-hidden="true">
  <circle cx="9" cy="9" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/>
  <path d="M9 2 A7 7 0 0 1 9 16 Z"/>
</svg>`;

export const ICON_DOC = `<svg viewBox="0 0 14 16" width="12" height="14" fill="currentColor" aria-hidden="true">
  <path d="M2 1.5C2 0.95 2.45 0.5 3 0.5H8.5L12 4V14.5C12 15.05 11.55 15.5 11 15.5H3C2.45 15.5 2 15.05 2 14.5V1.5ZM8 1.8V4.5H10.7L8 1.8ZM4 7V8.2H10V7H4ZM4 9.5V10.7H10V9.5H4ZM4 12V13.2H8V12H4Z"/>
</svg>`;

export const ICON_INFO = `<svg viewBox="0 0 14 16" width="12" height="14" fill="currentColor" aria-hidden="true">
  <circle cx="7" cy="3.2" r="1.4"/>
  <rect x="5.7" y="6.2" width="2.6" height="7.3" rx="0.5"/>
</svg>`;

export const ICON_LINK = `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M6.5 9.5l3-3"/>
  <path d="M8.8 5.2l1.2-1.2a2.5 2.5 0 0 1 3.5 3.5l-1.2 1.2"/>
  <path d="M7.2 10.8L6 12a2.5 2.5 0 0 1-3.5-3.5l1.2-1.2"/>
</svg>`;

export const ICON_STATUS_NONE = `<svg viewBox="0 0 14 14" width="11" height="11" fill="currentColor" aria-hidden="true">
  <rect x="2.5" y="6" width="9" height="2" rx="0.4"/>
</svg>`;

export const ICON_STATUS_FULL = `<svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <polyline points="2.2,7.3 5.5,10.6 11.8,3.6"/>
</svg>`;

export const ICON_STATUS_ZERO = `<svg viewBox="0 0 14 14" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true">
  <line x1="3" y1="3" x2="11" y2="11"/>
  <line x1="11" y1="3" x2="3" y2="11"/>
</svg>`;
