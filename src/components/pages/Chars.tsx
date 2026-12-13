/* A title's words, each kept whole on one line, with each English letter free to rise (the prototype split titles
   in the browser; here the split is in the page from the start). Arabic words are never split into letters. */
export default function Chars({ text, ar }: { text: string; ar?: boolean }) {
  return <>{text.split(' ').map((w, i) => (
    <span key={i}>{i > 0 && ' '}<span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>{(ar ? [w] : [...w]).map((c, k) => <span key={k} className="ch" style={{ display: 'inline-block' }}>{c}</span>)}</span></span>
  ))}</>;
}
