/* The only arrow on the site: a small chevron. dir="next" points forward (mirrors in Arabic), "back" the other way, "down" for skips. */
import s from './Chevron.module.css';
export default function Chevron({ dir = 'next' }: { dir?: 'next' | 'back' | 'down' }) {
  return <i aria-hidden className={`${s.c} ${s[dir]}`} />;
}
