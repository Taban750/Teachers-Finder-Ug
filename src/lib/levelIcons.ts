import { Baby, BookOpen, GraduationCap, Landmark, Microscope, Wrench, Hammer } from 'lucide-react';
import type { Level } from './data';

export const LEVEL_ICONS: Record<Level, typeof Baby> = {
  nursery: Baby, primary: BookOpen, secondary: Microscope,
  technical: Wrench, vocational: Hammer, tertiary: Landmark, university: GraduationCap,
};
