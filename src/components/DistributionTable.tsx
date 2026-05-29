import type { Project } from '../types';
import { getAmount, contributorTotal, categoryDistributedTotal } from '../utils/calculations';
import { fmt } from '../utils/format';

interface Props {
  project: Project;
  onAmountChange: (contributorId: string, categoryId: string, amount: number) => void;
}

export default function DistributionTable({ project, onAmountChange }: Props) {
  const { contributors, categories } = project;

  if (!contributors.length || !categories.length) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Distribution Table</h3>
        <p className="text-gray-400 text-sm text-center py-6">
          Add contributors and categories first
        </p>
      </div>
    );
  }

  function handleChange(contributorId: string, categoryId: string, val: string) {
    const num = parseFloat(val);
    onAmountChange(contributorId, categoryId, isNaN(num) || num < 0 ? 0 : num);
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h3 className="text-lg font-semibold text-gray-800 mb-3">Distribution Table</h3>
      <div className="overflow-x-auto -mx-5 px-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 px-2 font-medium text-gray-600 sticky left-0 bg-white min-w-[120px]">
                Contributor
              </th>
              {categories.map((cat) => (
                <th key={cat.id} className="text-right py-2 px-2 font-medium text-gray-600 min-w-[90px]">
                  {cat.name}
                </th>
              ))}
              <th className="text-right py-2 px-2 font-semibold text-gray-800 min-w-[80px]">Total</th>
            </tr>
          </thead>
          <tbody>
            {contributors.map((c) => (
              <tr key={c.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-2 px-2 font-medium text-gray-700 sticky left-0 bg-white">{c.name}</td>
                {categories.map((cat) => (
                  <td key={cat.id} className="py-1 px-1">
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={getAmount(project, c.id, cat.id) || ''}
                      onChange={(e) => handleChange(c.id, cat.id, e.target.value)}
                      placeholder="0"
                      className="w-full text-right px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </td>
                ))}
                <td className="py-2 px-2 text-right font-semibold text-gray-800">
                  {fmt(contributorTotal(project, c.id))}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-gray-300">
              <td className="py-2 px-2 font-semibold text-gray-700 sticky left-0 bg-white">
                Distributed
              </td>
              {categories.map((cat) => (
                <td key={cat.id} className="py-2 px-2 text-right font-semibold text-emerald-700">
                  {fmt(categoryDistributedTotal(project, cat.id))}
                </td>
              ))}
              <td className="py-2 px-2 text-right font-bold text-emerald-800">
                {fmt(contributors.reduce((s, c) => s + contributorTotal(project, c.id), 0))}
              </td>
            </tr>
            <tr className="text-gray-500">
              <td className="py-1 px-2 text-xs sticky left-0 bg-white">Extra</td>
              {categories.map((cat) => (
                <td key={cat.id} className="py-1 px-2 text-right text-xs">
                  {cat.extraAmount > 0 ? fmt(cat.extraAmount) : '-'}
                </td>
              ))}
              <td className="py-1 px-2 text-right text-xs font-medium">
                {fmt(categories.reduce((s, c) => s + c.extraAmount, 0))}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
