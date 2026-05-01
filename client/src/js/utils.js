/* ElectionGuide — Utility Functions */

/**
 * Safely escapes HTML characters in a string to prevent XSS.
 * @param {string} text - The input string to escape.
 * @returns {string} - The escaped string, safe for innerHTML insertion.
 */
export function escapeHtml(text) {
  if (text == null) return "";
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Centralized error handler for the frontend UI.
 * @param {Error|string} err - The error object or message.
 */
export function handleError(err) {
  console.error('[Frontend Error]:', err.message || err);
  import('./layout.js').then(m => m.showToast(err.message || 'An unexpected error occurred.', 'error'));
}
