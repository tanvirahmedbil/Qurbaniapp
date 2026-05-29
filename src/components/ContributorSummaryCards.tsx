import type { Project } from '../types';
import { getAmount, contributorTotal } from '../utils/calculations';
import { fmt } from '../utils/format';

interface Props {
  project: Project;
}

export default function ContributorSummaryCards({ project }: Props) {
  const { contributors, categories } = project;

  if (!contributors.length) return null;

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-800 mb-3">Individual Summaries</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {contributors.map((c) => {
          const total = contributorTotal(project, c.id);
          return (
            <div key={c.id} className="bg-white rounded-xl border border-gray-200 p-4">
              <h4 className="font-semibold text-gray-800 mb-2">{c.name}</h4>
              <ul className="space-y-1">
                {categories.map((cat) => {
                  const amount = getAmount(project, c.id, cat.id);
                  if (amount === 0) return null;
                  return (
                    <li key={cat.id} className="flex justify-between text-sm text-gray-600">
                      <span>{cat.name}</span>
                      <span>{fmt(amount)} {cat.unit}</span>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-3 pt-2 border-t border-gray-100 flex justify-between font-semibold text-gray-800">
                <span>Total</span>
                <span>{fmt(total)} kg</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
