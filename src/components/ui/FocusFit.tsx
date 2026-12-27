'use client';
/* Client half of FocusImage: sets object-position from the focal point, and again whenever the box changes size. */
import Image, { type ImageProps } from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { isUpload, sized } from '@/lib/cms/photo';
import { coverPosition, type Focus } from '@/lib/cover';

/* widths: the photo was made once, at these widths, as <src without .webp>-<width>.webp (WebP q90 straight from the
   client's original), so it is served as is and never compressed a second time by the image server. */
type Props = Omit<ImageProps, 'src' | 'fill'> & { src: string; focus: Focus | null; widths?: number[] };

export default function FocusFit({ src, style, alt, sizes = '100vw', focus: f, widths, ...rest }: Props) {
  const ref = useRef<HTMLImageElement>(null);
  const [pos, setPos] = useState(f ? `${(f[0] * 100).toFixed(0)}% ${(Math.min(f[1], f[2] ?? 1) * 100).toFixed(0)}%` : '50% 50%');

  useEffect(() => {
    const im = ref.current; if (!im || !f) return;
    const fit = () => setPos(coverPosition(f, im.naturalWidth, im.naturalHeight, im.clientWidth, im.clientHeight));
    if (im.complete) fit(); else im.addEventListener('load', fit, { once: true });
    const ro = new ResizeObserver(fit); ro.observe(im);
    return () => ro.disconnect();
  }, [src]); // eslint-disable-line react-hooks/exhaustive-deps

  const loader = isUpload(src) ? ({ width }: { width: number }) => sized(src, width) : widths ? ({ width }: { width: number }) => `${src.replace(/\.webp$/, '')}-${widths.find(w => w >= width) ?? widths[widths.length - 1]}.webp` : undefined;
  return <Image ref={ref} src={src} alt={alt} fill sizes={sizes} loader={loader} style={{ objectFit: 'cover', objectPosition: pos, ...style }} {...rest} {...(isUpload(src) ? { unoptimized: false } : {})} />;
}
