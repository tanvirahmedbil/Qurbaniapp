import type { Category } from '../types';
import { generateId } from '../utils/id';

export const DEFAULT_CATEGORY_NAMES = [
  'Meat',
  'Bones',
  'Head Pieces',
  'Nehari Pieces',
  'Kolija',
  'Hefsa',
];

export function makeDefaultCategories(): Category[] {
  return DEFAULT_CATEGORY_NAMES.map((name) => ({
    id: generateId(),
    name,
    unit: 'kg',
    extraAmount: 0,
  }));
}
