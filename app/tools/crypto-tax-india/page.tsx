import { toolMeta } from '@/lib/toolMeta';
import { worldOf } from '@/lib/worlds';
import ToolShell from '@/components/tools/ToolShell';
import CryptoTax from '@/components/tools/CryptoTax';

export const metadata = toolMeta('crypto-tax-india');
export const viewport = { themeColor: worldOf('cryptotax').bg };
export default function Page() { return <ToolShell slug="crypto-tax-india"><CryptoTax /></ToolShell>; }
