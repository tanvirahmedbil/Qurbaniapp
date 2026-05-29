import { motion } from 'motion/react';
import type { Project, Category } from '../../types';
import { getAmount, categoryGrandTotal, categoryDistributedTotal } from '../../utils/calculations';
import { fmt } from '../../utils/format';

interface Props {
  project: Project;
  category: Category;
  index: number;
  total: number;
  sharesEnabled: boolean;
  onAmountChange: (contributorId: string, categoryId: string, amount: number) => void;
  onExtraChange: (categoryId: string, amount: number) => void;
  onDistributeByShares: (categoryId: string, basisContributorId: string, amount: number) => void;
}

export default function CategoryDistributionStep({
  project,
  category,
  index,
  total,
  sharesEnabled,
  onAmountChange,
  onExtraChange,
  onDistributeByShares,
}: Props) {
  function handleAmount(contributorId: string, shares: number, val: string) {
    const num = parseFloat(val);
    const clean = isNaN(num) || num < 0 ? 0 : num;
    if (sharesEnabled && shares > 0) {
      onDistributeByShares(category.id, contributorId, clean);
    } else {
      onAmountChange(contributorId, category.id, clean);
    }
  }

  function handleExtra(val: string) {
    const num = parseFloat(val);
    onExtraChange(category.id, isNaN(num) || num < 0 ? 0 : num);
  }

  const distributed = categoryDistributedTotal(project, category.id);
  const grand = categoryGrandTotal(project, category.id);

  // per-share hint: derive from any contributor with shares + amount
  let perShare: number | null = null;
  for (const c of project.contributors) {
    const sh = c.shares ?? 0;
    const amt = getAmount(project, c.id, category.id);
    if (sharesEnabled && sh > 0 && amt > 0) {
      perShare = amt / sh;
      break;
    }
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wide">
          Part {index + 1} of {total}
        </span>
      </div>
      <h2 className="text-2xl font-bold text-gray-900 tracking-tight mb-1">{category.name}</h2>
      <p className="text-gray-500 text-sm mb-4">
        {sharesEnabled
          ? `Enter weight for any one person — the rest auto-fills by shares.`
          : `Enter how much each person receives (${category.unit}).`}
      </p>

      {sharesEnabled && perShare !== null && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 flex items-center gap-2 bg-emerald-50 text-emerald-700 rounded-xl px-4 py-2.5 text-sm font-medium"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          1 share = {fmt(perShare)} {category.unit}
        </motion.div>
      )}

      {project.contributors.length === 0 ? (
        <div className="text-center py-10 text-gray-400 text-sm">No contributors — go back and add some.</div>
      ) : (
        <div className="space-y-2">
          {project.contributors.map((c, i) => {
            const sh = c.shares ?? 0;
            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: i * 0.04 }}
                className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 border border-gray-100 shadow-sm"
              >
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-semibold shrink-0">
                  {c.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-gray-800 font-medium truncate block">{c.name}</span>
                  {sharesEnabled && (
                    <span className="text-xs text-gray-400">
                      {sh} share{sh === 1 ? '' : 's'}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 bg-gray-50 rounded-lg px-3 py-2 border border-gray-100 focus-within:border-emerald-400 focus-within:bg-white transition-colors">
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.1"
                    value={getAmount(project, c.id, category.id) || ''}
                    onChange={(e) => handleAmount(c.id, sh, e.target.value)}
                    placeholder="0"
                    className="w-16 bg-transparent outline-none text-right text-gray-900 font-semibold"
                  />
                  <span className="text-xs text-gray-400">{category.unit}</span>
                </div>
              </motion.div>
            );
          })}

          {/* Extra row */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: project.contributors.length * 0.04 }}
            className="flex items-center gap-3 bg-amber-50 rounded-xl px-4 py-3 border border-amber-100"
          >
            <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>
            </div>
            <div className="flex-1">
              <span className="text-amber-800 font-medium block">Extra / Undistributed</span>
              <span className="text-amber-600 text-xs">Leftover not given out</span>
            </div>
            <div className="flex items-center gap-1 bg-white rounded-lg px-3 py-2 border border-amber-200 focus-within:border-amber-400 transition-colors">
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.1"
                value={category.extraAmount || ''}
                onChange={(e) => handleExtra(e.target.value)}
                placeholder="0"
                className="w-16 bg-transparent outline-none text-right text-amber-900 font-semibold"
              />
              <span className="text-xs text-amber-400">{category.unit}</span>
            </div>
          </motion.div>
        </div>
      )}

      {/* Running totals */}
      <div className="mt-6 bg-gray-900 rounded-2xl p-4 text-white">
        <div className="flex justify-between text-sm text-gray-300 mb-1">
          <span>Distributed</span>
          <span className="font-semibold text-white">{fmt(distributed)} {category.unit}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-300 mb-2">
          <span>Extra</span>
          <span className="font-semibold text-amber-300">{fmt(category.extraAmount)} {category.unit}</span>
        </div>
        <div className="flex justify-between pt-2 border-t border-white/10">
          <span className="font-semibold">{category.name} total</span>
          <span className="font-bold text-emerald-300 text-lg">{fmt(grand)} {category.unit}</span>
        </div>
      </div>
    </div>
  );
}
