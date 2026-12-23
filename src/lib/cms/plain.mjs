/* The editor's plain form of a short text: *stars* = orange or emphasised (<em>), **double stars** = bold, a new line = <br/>. */
/** HTML to the plain form, or null when the text holds markup the plain form cannot carry
 * @param {string} h @returns {string | null} */
export const plain = h => {
  if (/\*/.test(h)) return null;
  const s = h.replace(/<br\s*\/?>/g, '\n').replace(/<\/?em>/g, '*').replace(/<\/?b>/g, '**').replace(/&amp;/g, '&');
  return /</.test(s) || (/[<&]/.test(h) && html(s) !== h.replace(/<br\s*\/?>/g, '<br/>').replace(/&(?!amp;)/g, '&amp;')) ? null : s;
};
/** @param {string} s */
export const html = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\n/g, '<br/>');
/** a text cut at its tags: phrases at even places, tags at odd ones
 * @param {string} h */
export const pieces = h => h.split(/(<[^>]+>)/);
/** the new wording in the form the original had: marked up only where the original was
 * @param {string} old @param {string} now */
export const like = (old, now) => (/[<&]/.test(old) ? html(now) : now.replace(/\*+/g, '').replace(/\s*\n\s*/g, ' '));
