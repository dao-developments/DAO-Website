/**
 * A photo that fills its box (object-fit: cover) and keeps its subject in view at any screen shape,
 * never cutting a building's roofline. Focal points come from content/focus.json, looked up here on the
 * server so the table never ships to the browser; FocusFit re-fits the crop to the real box on the client.
 */
import type { ImageProps } from 'next/image';
import { getFocus } from '@/lib/focus';
import FocusFit from './FocusFit';

type Props = Omit<ImageProps, 'src' | 'fill'> & { src: string; widths?: number[] };

export default function FocusImage(props: Props) {
  return <FocusFit {...props} focus={getFocus(props.src) ?? null} />;
}
