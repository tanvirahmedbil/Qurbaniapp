import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { Category } from '../../types';
import { generateId } from '../../utils/id';

interface Props {
  categories: Category[];
  onChange: (categories: Category[]) => void;
}

export default function CategoryStep({ categories, onChange }: Props) {
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const trimmed = name.trim();
  const duplicate =
    !!trimmed && categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase());

  function add() {
    if (!trimmed || duplicate) return;
    onChange([...categories, { id: generateId(), name: trimmed, unit: 'kg', extraAmount: 0 }]);
    setName('');
  }

  function remove(id: string) {
    onChange(categories.filter((c) => c.id !== id));
  }

  function saveEdit() {
    if (!editName.trim() || !editingId) return;
    onChange(categories.map((c) => (c.id === editingId ? { ...c, name: editName.trim() } : c)));
    setEditingId(null);
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 tracking-tight mb-1">What's being shared?</h2>
      <p className="text-gray-500 text-sm mb-6">Common parts are ready — edit, add, or remove any.</p>

      <div className="flex gap-2 mb-5">
        <div className="flex-1 bg-gray-50 rounded-xl px-4 py-3.5 border border-gray-100 focus-within:border-emerald-400 focus-within:bg-white transition-colors">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
            placeholder="Add custom category"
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
      {duplicate && <p className="text-amber-600 text-xs px-1 -mt-3 mb-3">Already exists</p>}

      <div className="grid grid-cols-2 gap-2">
        <AnimatePresence mode="popLayout">
          {categories.map((c, i) => (
            <motion.div
              key={c.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
              transition={{ duration: 0.25, delay: i * 0.03 }}
              className="bg-white rounded-xl px-4 py-3 border border-gray-100 shadow-sm"
            >
              {editingId === c.id ? (
                <div className="flex flex-col gap-2">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                    className="w-full bg-gray-50 rounded-lg px-2 py-1.5 outline-none text-gray-900 border border-emerald-300 text-sm"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button onClick={saveEdit} className="text-emerald-600 text-xs font-semibold">Save</button>
                    <button onClick={() => setEditingId(null)} className="text-gray-400 text-xs">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-1">
                  <span className="text-gray-800 font-medium text-sm truncate">{c.name}</span>
                  <div className="flex shrink-0">
                    <button
                      onClick={() => {
                        setEditingId(c.id);
                        setEditName(c.name);
                      }}
                      className="text-gray-300 hover:text-gray-500 p-1"
                      aria-label="Edit"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button
                      onClick={() => remove(c.id)}
                      className="text-red-300 hover:text-red-500 p-1"
                      aria-label="Remove"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {categories.length === 0 && (
        <div className="text-center py-10 text-gray-400 text-sm">Add at least one category</div>
      )}
    </div>
  );
}
