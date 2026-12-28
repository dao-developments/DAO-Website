/* A place still to be filled in, drawn only in the editor's own view (EditMode.tsx gives it its look; everyone else never gets it).
   `path` is the box it opens; `act` does something at once: "photos" chooses photos, "add" puts a new part at the end of the list. */
export const ghost = (words: string, id: string, path: string, act = '', look = '') =>
  `<span class="dao-g ${look}" role="button" data-edit='${JSON.stringify([id, 'project', path]).replace(/'/g, '&#39;')}'${act ? ` data-do="${act}"` : ''}><b>+</b><span>${words}</span></span>`;
export const placed = (id: string, list: string, key?: string) => (key ? ` data-at='${JSON.stringify([id, 'project', list, key])}'` : '');
