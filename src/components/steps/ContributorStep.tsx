import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { Contributor, Project } from '../../types';
import { generateId } from '../../utils/id';
import { totalShares, sharesValid, MAX_SHARES } from '../../utils/calculations';

interface Props {
  project: Project;
  contributors: Contributor[];
  sharesEnabled: boolean;
  onChange: (contributors: Contributor[]) => void;
  onToggleShares: (enabled: boolean) => void;
}

export default function ContributorStep({
  project,
  contributors,
  sharesEnabled,
  onChange,
  onToggleShares,
}: Props) {
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const trimmed = name.trim();
  const duplicate =
    !!trimmed && contributors.some((c) => c.name.toLowerCase() === trimmed.toLowerCase());

  function add() {
    if (!trimmed || duplicate) return;
    onChange([...contributors, { id: generateId(), name: trimmed, shares: sharesEnabled ? 1 : undefined }]);
    setName('');
  }

  function remove(id: string) {
    onChange(contributors.filter((c) => c.id !== id));
  }

  function saveEdit() {
    if (!editName.trim() || !editingId) return;
    onChange(contributors.map((c) => (c.id === editingId ? { ...c, name: editName.trim() } : c)));
    setEditingId(null);
  }

  function setShares(id: string, n: number) {
    const clamped = Math.max(1, Math.min(MAX_SHARES, n));
    onChange(contributors.map((c) => (c.id === id ? { ...c, shares: clamped } : c)));
  }

  function toggle(on: boolean) {
    // when enabling, give every contributor at least 1 share
    if (on) {
      onChange(contributors.map((c) => ({ ...c, shares: c.shares ?? 1 })));
    }
    onToggleShares(on);
  }

  const total = totalShares(project);
  const valid = sharesValid(project);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 tracking-tight mb-1">Who's sharing?</h2>
      <p className="text-gray-500 text-sm mb-5">Add everyone receiving a portion.</p>

      {/* Shares toggle */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-4">
        <div className="flex items-center justify-between">
          <div className="pr-3">
            <div className="font-semibold text-gray-900">Weighted shares</div>
            <div className="text-xs text-gray-500 mt-0.5">
              Auto-split by share ratio. Enter weight once, the rest fills in.
            </div>
          </div>
          <button
            onClick={() => toggle(!sharesEnabled)}
            className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
              sharesEnabled ? 'bg-emerald-500' : 'bg-gray-200'
            }`}
            aria-label="Toggle weighted shares"
          >
            <motion.div
              className="absolute top-1 w-5 h-5 bg-white rounded-full shadow"
              animate={{ left: sharesEnabled ? 26 : 4 }}
              transition={{ type: 'spring', damping: 25, stiffness: 400 }}
            />
          </button>
        </div>

        <AnimatePresence>
          {sharesEnabled && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div
                className={`mt-3 flex items-center justify-between rounded-xl px-3 py-2 text-sm ${
                  valid
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                <span className="font-medium">
                  Total shares: {total} / {MAX_SHARES}
                </span>
                <span className="text-xs">
                  {valid ? '✓ valid (odd)' : 'Must be odd: 1, 3, 5, or 7'}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex gap-2 mb-2">
        <div className="flex-1 bg-gray-50 rounded-xl px-4 py-3.5 border border-gray-100 focus-within:border-emerald-400 focus-within:bg-white transition-colors">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
            placeholder="Name"
            className="w-full bg-transparent outline-none text-gray-900 placeholder:text-gray-400"
          />
        </div>
        <button
          onClick={add}
          disabled={!trimmed || duplicate}
          className="px-5 bg-emerald-600 text-white rounded-xl font-semibold disabled:opacity-30 active:scale-95 transition-all"
        >
          Add
        </button>
      </div>
      <div className="h-5 mb-1">
        {duplicate && <p className="text-amber-600 text-xs px-1">Already added</p>}
      </div>

      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {contributors.map((c, i) => (
            <motion.div
              key={c.id}
              layout
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12, transition: { duration: 0.15 } }}
              transition={{ duration: 0.25, delay: i * 0.03 }}
              className="bg-white rounded-xl px-4 py-3 border border-gray-100 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-semibold shrink-0">
                  {c.name.charAt(0).toUpperCase()}
                </div>
                {editingId === c.id ? (
                  <>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                      className="flex-1 bg-gray-50 rounded-lg px-3 py-1.5 outline-none text-gray-900 border border-emerald-300"
                      autoFocus
                    />
                    <button onClick={saveEdit} className="text-emerald-600 text-sm font-semibold">Save</button>
                  </>
                ) : (
                  <>
                    <span className="flex-1 text-gray-800 font-medium truncate">{c.name}</span>
                    <button
                      onClick={() => {
                        setEditingId(c.id);
                        setEditName(c.name);
                      }}
                      className="text-gray-400 hover:text-gray-600 p-1"
                      aria-label="Edit"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button
                      onClick={() => remove(c.id)}
                      className="text-red-400 hover:text-red-600 p-1"
                      aria-label="Remove"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </>
                )}
              </div>

              {sharesEnabled && editingId !== c.id && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Shares
                    </span>
                    <span className="text-xs text-gray-400">how many portions this person gets</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: MAX_SHARES }, (_, n) => n + 1)
                      .filter((n) => n % 2 === 1)
                      .map((n) => {
                      const active = (c.shares ?? 1) === n;
                      return (
                        <button
                          key={n}
                          onClick={() => setShares(c.id, n)}
                          className={`flex-1 h-9 rounded-lg text-sm font-semibold transition-all active:scale-90 ${
                            active
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : 'bg-gray-50 text-gray-500 border border-gray-100 hover:border-emerald-200'
                          }`}
                          aria-label={`${n} share${n === 1 ? '' : 's'}`}
                        >
                          {n}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        {contributors.length === 0 && (
          <div className="text-center py-10 text-gray-400 text-sm">No one added yet</div>
        )}
      </div>
    </div>
  );
}
