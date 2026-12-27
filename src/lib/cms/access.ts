/* Who may see drafts. The editor leaves a one-time key in Sanity that only a signed-in editor can write and only this site's own
   read token can read; the site checks it and gives the browser a pass for twelve hours, signed with that token. Next's own
   draft cookie alone is not enough: it never expires, so someone taken off the team could keep it. */
import { cookies, draftMode } from 'next/headers';
import { cache } from 'react';

export const PASS = 'dao-edit', HOURS = 12;
const token = () => process.env.SANITY_READ_TOKEN || '';
const sign = async (t: string) => {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode('dao-edit:' + token()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(t))), b => b.toString(16).padStart(2, '0')).join('');
};
export const makePass = async () => { const until = String(Date.now() + HOURS * 36e5); return `${until}.${await sign(until)}`; };
const good = async (v?: string) => {
  const [until, sig] = (v || '').split('.'); if (!token() || !sig || !(+until > Date.now())) return false;
  const want = await sign(until); let d = want.length ^ sig.length; for (let i = 0; i < want.length; i++) d |= want.charCodeAt(i) ^ sig.charCodeAt(i); return d === 0;
};
/** true only for a visitor who came through the editor in the last twelve hours; public pages never read a cookie */
export const editing = cache(async (): Promise<boolean> => (await draftMode()).isEnabled && good((await cookies()).get(PASS)?.value));
