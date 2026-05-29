import type { Project } from '../types';
import { generateId } from '../utils/id';

export function createDemoProject(): Project {
  const rihazId = generateId();
  const uncleId = generateId();
  const tarekId = generateId();

  const meatId = generateId();
  const haddiId = generateId();
  const headId = generateId();
  const nehariId = generateId();
  const kolijaId = generateId();
  const hefsaId = generateId();

  return {
    id: generateId(),
    name: 'Eid ul Adha 2026',
    date: '2026-06-07',
    notes: 'Demo project — family qurbani distribution',
    createdAt: new Date().toISOString(),
    contributors: [
      { id: rihazId, name: 'Rihaz' },
      { id: uncleId, name: 'Uncle' },
      { id: tarekId, name: 'Tarek' },
    ],
    categories: [
      { id: meatId, name: 'Meat', unit: 'kg', extraAmount: 1 },
      { id: haddiId, name: 'Bones', unit: 'kg', extraAmount: 1.5 },
      { id: headId, name: 'Head Pieces', unit: 'kg', extraAmount: 1 },
      { id: nehariId, name: 'Nehari Pieces', unit: 'kg', extraAmount: 0 },
      { id: kolijaId, name: 'Kolija', unit: 'kg', extraAmount: 1 },
      { id: hefsaId, name: 'Hefsa', unit: 'kg', extraAmount: 0 },
    ],
    distributions: [
      { contributorId: rihazId, categoryId: meatId, amount: 36 },
      { contributorId: rihazId, categoryId: haddiId, amount: 19 },
      { contributorId: rihazId, categoryId: headId, amount: 3 },
      { contributorId: rihazId, categoryId: nehariId, amount: 2 },
      { contributorId: rihazId, categoryId: kolijaId, amount: 2 },
      { contributorId: rihazId, categoryId: hefsaId, amount: 1.5 },

      { contributorId: uncleId, categoryId: meatId, amount: 36 },
      { contributorId: uncleId, categoryId: haddiId, amount: 19 },
      { contributorId: uncleId, categoryId: headId, amount: 3 },
      { contributorId: uncleId, categoryId: nehariId, amount: 2 },
      { contributorId: uncleId, categoryId: kolijaId, amount: 2 },
      { contributorId: uncleId, categoryId: hefsaId, amount: 1.5 },

      { contributorId: tarekId, categoryId: meatId, amount: 12 },
      { contributorId: tarekId, categoryId: haddiId, amount: 7 },
      { contributorId: tarekId, categoryId: headId, amount: 1 },
      { contributorId: tarekId, categoryId: nehariId, amount: 1 },
      { contributorId: tarekId, categoryId: kolijaId, amount: 1 },
      { contributorId: tarekId, categoryId: hefsaId, amount: 1 },
    ],
  };
}
