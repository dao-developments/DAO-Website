/* The screen itself holds nothing private: everything it shows is asked from /admin/api, which checks who is signed in. */
import Admin from '@/components/admin/Admin';

export const dynamic = 'force-dynamic';
export default function Page() { return <Admin />; }
