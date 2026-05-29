import type { Project, Distribution } from '../types';

export const MAX_SHARES = 7;

export function totalShares(project: Project): number {
  return project.contributors.reduce((s, c) => s + (c.shares ?? 0), 0);
}

export function sharesValid(project: Project): boolean {
  const t = totalShares(project);
  return t > 0 && t <= MAX_SHARES && t % 2 === 1;
}

// Auto-distribute one category proportionally by share count from a single basis entry.
export function distributeByShares(
  project: Project,
  categoryId: string,
  basisContributorId: string,
  basisAmount: number
): Distribution[] {
  const basis = project.contributors.find((c) => c.id === basisContributorId);
  const basisShares = basis?.shares ?? 0;
  if (!basis || basisShares <= 0) return project.distributions;

  const perShare = basisAmount / basisShares;
  const rest = project.distributions.filter((d) => d.categoryId !== categoryId);

  for (const c of project.contributors) {
    const sh = c.shares ?? 0;
    const amount =
      c.id === basisContributorId ? basisAmount : Math.round(sh * perShare * 100) / 100;
    rest.push({ contributorId: c.id, categoryId, amount });
  }
  return rest;
}

export function getAmount(project: Project, contributorId: string, categoryId: string): number {
  const d = project.distributions.find(
    (x) => x.contributorId === contributorId && x.categoryId === categoryId
  );
  return d?.amount ?? 0;
}

export function contributorTotal(project: Project, contributorId: string): number {
  return project.categories.reduce(
    (sum, cat) => sum + getAmount(project, contributorId, cat.id),
    0
  );
}

export function categoryDistributedTotal(project: Project, categoryId: string): number {
  return project.contributors.reduce(
    (sum, c) => sum + getAmount(project, c.id, categoryId),
    0
  );
}

export function totalDistributed(project: Project): number {
  return project.contributors.reduce((sum, c) => sum + contributorTotal(project, c.id), 0);
}

export function totalExtra(project: Project): number {
  return project.categories.reduce((sum, cat) => sum + cat.extraAmount, 0);
}

export function grandTotal(project: Project): number {
  return totalDistributed(project) + totalExtra(project);
}

export function categoryGrandTotal(project: Project, categoryId: string): number {
  const cat = project.categories.find((c) => c.id === categoryId);
  return categoryDistributedTotal(project, categoryId) + (cat?.extraAmount ?? 0);
}
