/* What AI tools read about the firm (content/company.json, or "Company details for Google and AI" in the editor). */
import { published } from '@/lib/cms';

export const dynamic = 'force-static';
export const GET = async () => new Response((await published()).company.llms, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
