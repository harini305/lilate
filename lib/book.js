'use client';
// Tiny event bus: any "Book" / "Reserve" control pre-selects studio + class in #book.
export const BOOK_EVENT = 'lilates:book';
export function requestBooking(detail = {}) {
  if (typeof window === 'undefined') return;
  window.__lilatesBooking = detail;
  window.dispatchEvent(new CustomEvent(BOOK_EVENT, { detail }));
}
