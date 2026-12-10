/* Until the hero's pin is built (MOTION-SPEC §1), the statement shows as its own quiet screen. Remove this component once the hero carries it. */
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import s from './Statement.module.css';
export default function Statement({ c, l }: { c: Home['hero']; l: Locale }) {
  return <section className={s.st}><p>{t(c.statement, l)}</p></section>;
}
