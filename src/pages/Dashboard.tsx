import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { Project } from '../types';
import { loadProjects, saveProject, deleteProject as removeProject } from '../store/storage';
import { createDemoProject } from '../store/demo';
import { makeDefaultCategories } from '../store/defaults';
import { totalDistributed, totalExtra } from '../utils/calculations';
import { fmt } from '../utils/format';
import { generateId } from '../utils/id';

interface Props {
  onOpenProject: (id: string) => void;
}

export default function Dashboard({ onOpenProject }: Props) {
  const [projects, setProjects] = useState<Project[]>(loadProjects);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');

  function refresh() {
    setProjects(loadProjects());
  }

  function createProject() {
    if (!name.trim()) return;
    const project: Project = {
      id: generateId(),
      name: name.trim(),
      date,
      notes: notes.trim(),
      contributors: [],
      categories: makeDefaultCategories(),
      distributions: [],
      createdAt: new Date().toISOString(),
    };
    saveProject(project);
    setName('');
    setDate('');
    setNotes('');
    setShowForm(false);
    onOpenProject(project.id);
  }

  function handleDelete(id: string) {
    if (!confirm('Delete this entry? This cannot be undone.')) return;
    removeProject(id);
    refresh();
  }

  function handleDuplicate(p: Project) {
    const dup: Project = {
      ...structuredClone(p),
      id: generateId(),
      name: `${p.name} (Copy)`,
      createdAt: new Date().toISOString(),
    };
    saveProject(dup);
    refresh();
  }

  function addDemo() {
    const demo = createDemoProject();
    saveProject(demo);
    refresh();
  }

  return (
    <div className="min-h-[100dvh] bg-gradient-to-b from-gray-50 to-gray-100">
      <div className="max-w-md mx-auto px-5 pt-12 pb-28">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8"
        >
          <div className="flex items-center gap-2.5 mb-1">
            <span className="text-2xl">⚖️</span>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Qurbani Calculator</h1>
          </div>
          <p className="text-sm text-gray-500 pl-9">Distribute meat fairly, every Eid</p>
        </motion.div>

        {/* Entry list */}
        {projects.length === 0 && !showForm && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="text-center py-16"
          >
            <div className="text-6xl mb-4">🥩</div>
            <p className="text-gray-700 font-medium">No entries yet</p>
            <p className="text-gray-400 text-sm mt-1 mb-6">Create your first distribution</p>
            <button
              onClick={addDemo}
              className="text-emerald-600 text-sm font-medium hover:text-emerald-700 transition-colors"
            >
              Load demo data
            </button>
          </motion.div>
        )}

        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {projects.map((p, i) => (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.2 } }}
                transition={{ duration: 0.35, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden active:scale-[0.99] transition-transform"
              >
                <button
                  onClick={() => onOpenProject(p.id)}
                  className="w-full text-left p-5"
                >
                  <h3 className="font-semibold text-gray-900 text-lg truncate">{p.name}</h3>
                  {p.date && <p className="text-xs text-gray-400 mt-0.5">{p.date}</p>}
                  <div className="flex gap-2 mt-3">
                    <Stat label="People" value={String(p.contributors.length)} />
                    <Stat label="Distributed" value={`${fmt(totalDistributed(p))} kg`} />
                    {totalExtra(p) > 0 && <Stat label="Extra" value={`${fmt(totalExtra(p))} kg`} />}
                  </div>
                </button>
                <div className="flex border-t border-gray-50">
                  <button
                    onClick={() => onOpenProject(p.id)}
                    className="flex-1 py-3 text-sm font-medium text-emerald-600 hover:bg-emerald-50 transition-colors"
                  >
                    Open
                  </button>
                  <button
                    onClick={() => handleDuplicate(p)}
                    className="flex-1 py-3 text-sm font-medium text-gray-500 hover:bg-gray-50 transition-colors border-l border-gray-50"
                  >
                    Duplicate
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="flex-1 py-3 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors border-l border-gray-50"
                  >
                    Delete
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Floating New Entry button */}
      <div className="fixed bottom-0 left-0 right-0 pointer-events-none">
        <div className="max-w-md mx-auto px-5 pb-6">
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            onClick={() => setShowForm(true)}
            className="pointer-events-auto w-full py-4 bg-emerald-600 text-white rounded-2xl font-semibold shadow-lg shadow-emerald-600/25 hover:bg-emerald-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            New Entry
          </motion.button>
        </div>
      </div>

      {/* New Entry sheet */}
      <AnimatePresence>
        {showForm && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)}
              className="fixed inset-0 bg-black/40 z-40"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl"
            >
              <div className="max-w-md mx-auto px-5 pt-3 pb-8">
                <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
                <h2 className="text-xl font-bold text-gray-900 mb-5">New Entry</h2>
                <div className="space-y-3">
                  <Field>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && createProject()}
                      placeholder="Entry name (e.g. Eid ul Adha 2026)"
                      className="w-full bg-transparent outline-none text-gray-900 placeholder:text-gray-400"
                      autoFocus
                    />
                  </Field>
                  <Field>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-transparent outline-none text-gray-900"
                    />
                  </Field>
                  <Field>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Notes (optional)"
                      rows={2}
                      className="w-full bg-transparent outline-none text-gray-900 placeholder:text-gray-400 resize-none"
                    />
                  </Field>
                </div>
                <button
                  onClick={createProject}
                  disabled={!name.trim()}
                  className="w-full mt-5 py-4 bg-emerald-600 text-white rounded-2xl font-semibold disabled:opacity-30 active:scale-[0.98] transition-all"
                >
                  Continue
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-50 rounded-lg px-2.5 py-1.5">
      <div className="text-[10px] uppercase tracking-wide text-gray-400 font-medium">{label}</div>
      <div className="text-sm font-semibold text-gray-700">{value}</div>
    </div>
  );
}

function Field({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-100 focus-within:border-emerald-400 focus-within:bg-white transition-colors">
      {children}
    </div>
  );
}
