import { toolMeta } from '@/lib/toolMeta';
import { worldOf } from '@/lib/worlds';
import ToolShell from '@/components/tools/ToolShell';
import TokenCheck from '@/components/tools/TokenCheck';

export const metadata = toolMeta('token-checker');
export const viewport = { themeColor: worldOf('rugguard').bg };
export default function Page() { return <ToolShell slug="token-checker"><TokenCheck /></ToolShell>; }
