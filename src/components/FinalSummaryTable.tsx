import type { Project } from '../types';
import {
  getAmount,
  contributorTotal,
  categoryDistributedTotal,
  totalDistributed,
  totalExtra,
  grandTotal,
  categoryGrandTotal,
} from '../utils/calculations';
import { fmt } from '../utils/format';

interface Props {
  project: Project;
}

export default function FinalSummaryTable({ project }: Props) {
  const { contributors, categories } = project;

  if (!contributors.length || !categories.length) return null;

  const distributed = totalDistributed(project);
  const extra = totalExtra(project);
  const grand = grandTotal(project);

  return (
    <div id="final-summary">
      <h3 className="text-lg font-semibold text-gray-800 mb-3">Complete Distribution Summary</h3>
      <div className="bg-white rounded-xl border border-gray-200 p-5 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-gray-300">
              <th className="text-left py-2 px-2 font-medium text-gray-600">Contributor</th>
              {categories.map((cat) => (
                <th key={cat.id} className="text-right py-2 px-2 font-medium text-gray-600">
                  {cat.name}
                </th>
              ))}
              <th className="text-right py-2 px-2 font-semibold text-gray-800">Total Received</th>
            </tr>
          </thead>
          <tbody>
            {contributors.map((c) => (
              <tr key={c.id} className="border-b border-gray-100">
                <td className="py-2 px-2 font-medium text-gray-700">{c.name}</td>
                {categories.map((cat) => (
                  <td key={cat.id} className="py-2 px-2 text-right text-gray-600">
                    {fmt(getAmount(project, c.id, cat.id))} {cat.unit}
                  </td>
                ))}
                <td className="py-2 px-2 text-right font-semibold text-gray-800">
                  {fmt(contributorTotal(project, c.id))} kg
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-gray-300 bg-emerald-50">
              <td className="py-2 px-2 font-semibold text-emerald-800">Distributed Total</td>
              {categories.map((cat) => (
                <td key={cat.id} className="py-2 px-2 text-right font-semibold text-emerald-700">
                  {fmt(categoryDistributedTotal(project, cat.id))} {cat.unit}
                </td>
              ))}
              <td className="py-2 px-2 text-right font-bold text-emerald-800">
                {fmt(distributed)} kg
              </td>
            </tr>
            <tr className="bg-amber-50">
              <td className="py-2 px-2 font-semibold text-amber-800">Extra / Undistributed</td>
              {categories.map((cat) => (
                <td key={cat.id} className="py-2 px-2 text-right text-amber-700">
                  {cat.extraAmount > 0 ? `${fmt(cat.extraAmount)} ${cat.unit}` : '-'}
                </td>
              ))}
              <td className="py-2 px-2 text-right font-bold text-amber-800">
                {fmt(extra)} kg
              </td>
            </tr>
            <tr className="bg-gray-100">
              <td className="py-3 px-2 font-bold text-gray-900 text-base">Grand Total</td>
              {categories.map((cat) => (
                <td key={cat.id} className="py-3 px-2 text-right font-bold text-gray-800">
                  {fmt(categoryGrandTotal(project, cat.id))} {cat.unit}
                </td>
              ))}
              <td className="py-3 px-2 text-right font-bold text-gray-900 text-base">
                {fmt(grand)} kg
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
