'use client';
/**
 * A photo that fills its box (object-fit: cover) and keeps its subject in view at any screen shape,
 * never cutting a building's roofline. Focal points come from content/focus.json.
 */
import Image, { type ImageProps } from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { coverPosition, getFocus } from '@/lib/focus';

type Props = Omit<ImageProps, 'src' | 'fill'> & { src: string };

export default function FocusImage({ src, style, alt, sizes = '100vw', ...rest }: Props) {
  const ref = useRef<HTMLImageElement>(null);
  const f = getFocus(src);
  const [pos, setPos] = useState(f ? `${(f[0] * 100).toFixed(0)}% ${(Math.min(f[1], f[2] ?? 1) * 100).toFixed(0)}%` : '50% 50%');

  useEffect(() => {
    const im = ref.current; if (!im || !f) return;
    const fit = () => setPos(coverPosition(f, im.naturalWidth, im.naturalHeight, im.clientWidth, im.clientHeight));
    if (im.complete) fit(); else im.addEventListener('load', fit, { once: true });
    const ro = new ResizeObserver(fit); ro.observe(im);
    return () => ro.disconnect();
  }, [src]); // eslint-disable-line react-hooks/exhaustive-deps

  return <Image ref={ref} src={src} alt={alt} fill sizes={sizes} style={{ objectFit: 'cover', objectPosition: pos, ...style }} {...rest} />;
}
