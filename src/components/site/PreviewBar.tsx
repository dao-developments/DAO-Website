'use client';
/* Shown only to an editor looking at unpublished drafts: a small label, a refresh and a way out. */
import { usePathname } from 'next/navigation';
import s from './PreviewBar.module.css';

export default function PreviewBar() {
  const path = usePathname() || '/en';
  return (
    <div className={s.bar} dir="ltr">
      <b>Preview</b><span>Not published yet</span>
      <button type="button" onClick={() => location.reload()}>Refresh</button>
      <a href={`/admin/leave?to=${path}`}>Leave preview</a>
    </div>
  );
}
