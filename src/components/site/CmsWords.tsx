'use client';
import type { ReactNode } from 'react';
import { Ctx, type Changed } from '@/lib/cms/client';

export default function CmsWords({ value, children }: { value: Changed; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
