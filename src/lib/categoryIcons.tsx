import {
  AlignLeft,
  ArrowLeftRight,
  BookOpen,
  Calculator,
  Code2,
  FileText,
  Film,
  Headphones,
  HeartPulse,
  Image as ImageIcon,
  Landmark,
  Layers,
  ShieldCheck,
  Sigma,
  Timer,
  TrendingUp,
  Wand2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  'health-calculators': HeartPulse,
  'financial-calculators': Landmark,
  'math-calculators': Sigma,
  'image-tools': ImageIcon,
  'pdf-tools': FileText,
  'audio-tools': Headphones,
  'video-tools': Film,
  'text-tools': AlignLeft,
  'developer-tools': Code2,
  'productivity-tools': Timer,
  generators: Wand2,
  converters: ArrowLeftRight,
};

export function getCategoryIcon(categoryId: string): LucideIcon {
  return CATEGORY_ICON_MAP[categoryId] ?? Calculator;
}

export function getArticleCategoryIcon(category: string): LucideIcon {
  const c = category.toLowerCase();
  if (c.includes('finance')) return TrendingUp;
  if (c.includes('health')) return HeartPulse;
  if (c.includes('math')) return Sigma;
  if (c.includes('privacy') || c.includes('security')) return ShieldCheck;
  if (c.includes('image') || c.includes('web performance') || c.includes('design')) return ImageIcon;
  if (c.includes('developer')) return Code2;
  if (c.includes('media')) return Headphones;
  if (c.includes('pdf') || c.includes('document')) return FileText;
  if (c.includes('storage') || c.includes('unit')) return Layers;
  return BookOpen;
}
