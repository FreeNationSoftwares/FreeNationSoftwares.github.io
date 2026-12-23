import { toolMeta } from '@/lib/toolMeta';
import { worldOf } from '@/lib/worlds';
import ToolShell from '@/components/tools/ToolShell';
import BotCost from '@/components/tools/BotCost';

export const metadata = toolMeta('telegram-bot-cost');
export const viewport = { themeColor: worldOf('autoforward').bg };
export default function Page() { return <ToolShell slug="telegram-bot-cost"><BotCost /></ToolShell>; }
