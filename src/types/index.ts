export interface Contributor {
  id: string;
  name: string;
  shares?: number;
}

export interface Category {
  id: string;
  name: string;
  unit: string;
  extraAmount: number;
}

export interface Distribution {
  contributorId: string;
  categoryId: string;
  amount: number;
}

export interface Project {
  id: string;
  name: string;
  date: string;
  notes: string;
  contributors: Contributor[];
  categories: Category[];
  distributions: Distribution[];
  createdAt: string;
  sharesEnabled?: boolean;
}
