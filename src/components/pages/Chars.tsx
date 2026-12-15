/* A title's words, each kept whole on one line, with each English letter free to rise (the prototype split titles
   in the browser; here the split is in the page from the start). Arabic words are never split into letters. */
/* whole: the text is one unbreakable piece (its spaces become no-break spaces, or the letter boxes swallow them) (the prototype did this for the coloured part of some titles) */
export default function Chars({ text, ar, whole }: { text: string; ar?: boolean; whole?: boolean }) {
  return <>{(whole ? [text] : text.split(' ')).map((w, i) => (
    <span key={i}>{i > 0 && ' '}<span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>{(ar ? [w] : [...w]).map((c, k) => <span key={k} className="ch" style={{ display: 'inline-block' }}>{c === ' ' ? '\u00a0' : c}</span>)}</span></span>
  ))}</>;
}
