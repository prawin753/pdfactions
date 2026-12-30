import {
  Combine, FileImage, Hash, Images, LayoutGrid, Lock, LockOpen, Minimize2, PenLine, ScanText, Scissors, Stamp,
  type LucideIcon,
} from 'lucide-react';
import { TOOLS, type Page } from '../pages.ts';

/** How tools are grouped on screen. The colour of a tool's icon shows its group. */
const GROUPS = [
  { name: 'Organize', colour: 'blue', tools: ['/merge-pdf', '/split-pdf', '/organize-pdf'] },
  { name: 'Optimize', colour: 'green', tools: ['/compress-pdf', '/ocr-pdf'] },
  { name: 'Convert', colour: 'amber', tools: ['/jpg-to-pdf', '/pdf-to-jpg'] },
  { name: 'Edit and sign', colour: 'violet', tools: ['/sign-pdf', '/watermark-pdf', '/add-page-numbers'] },
  { name: 'Security', colour: 'rose', tools: ['/protect-pdf', '/unlock-pdf'] },
];

const ICONS: Record<string, LucideIcon> = {
  '/merge-pdf': Combine, '/split-pdf': Scissors, '/organize-pdf': LayoutGrid, '/compress-pdf': Minimize2,
  '/ocr-pdf': ScanText, '/jpg-to-pdf': Images, '/pdf-to-jpg': FileImage, '/sign-pdf': PenLine,
  '/watermark-pdf': Stamp, '/add-page-numbers': Hash, '/protect-pdf': Lock, '/unlock-pdf': LockOpen,
};

export const CATALOG = GROUPS.map((group) => ({
  ...group,
  tools: group.tools.map((path) => ({ page: TOOLS.find((t) => t.path === path) as Page, Icon: ICONS[path] })),
}));
