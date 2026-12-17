/* A project's name in a photo credit, linked to its page when it is one of DAO's projects (src/lib/projectLink.ts).
   No underline (client, 17 Dec); it turns orange under the pointer. */
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Locale } from '@/lib/i18n';
import { creditHref } from '@/lib/projectLink';
import s from './CreditLink.module.css';

export default function CreditLink({ en, l, children }: { en: string; l: Locale; children: ReactNode }) {
  const href = creditHref(en, l);
  return href ? <Link href={href} prefetch={false} className={s.a}>{children}</Link> : <>{children}</>;
}

/* "Name · Place" with the name linked */
export function Credit({ en, text, l }: { en: string; text: string; l: Locale }) {
  const [name, ...rest] = text.split(' · ');
  return <><CreditLink en={en} l={l}>{name}</CreditLink>{rest.length ? ' · ' + rest.join(' · ') : ''}</>;
}
