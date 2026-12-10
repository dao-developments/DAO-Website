/* Rich text from our own content files (only <em>, <br/>, <b>, <span>, <li>). Never pass user input here. */
import type { ElementType } from 'react';
export default function Html({ as: Tag = 'span', html, className }: { as?: ElementType; html: string; className?: string }) {
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
