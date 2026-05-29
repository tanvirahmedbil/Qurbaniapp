import { useState, useEffect, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { Project } from '../types';
import { getProject, saveProject } from '../store/storage';
import { makeDefaultCategories } from '../store/defaults';
import { grandTotal, distributeByShares, sharesValid, totalShares, MAX_SHARES } from '../utils/calculations';
import { fmt } from '../utils/format';
import ContributorStep from '../components/steps/ContributorStep';
import CategoryStep from '../components/steps/CategoryStep';
import CategoryDistributionStep from '../components/steps/CategoryDistributionStep';
import FullDistributionView from '../components/FullDistributionView';

interface Props {
  projectId: string;
  onBack: () => void;
}

const slide = {
  enter: (dir: number) => ({ x: dir > 0 ? 48 : -48, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -48 : 48, opacity: 0 }),
};

export default function ProjectView({ projectId, onBack }: Props) {
  const [project, setProject] = useState<Project | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [showFull, setShowFull] = useState(false);

  useEffect(() => {
    const p = getProject(projectId);
    if (p) setProject(p);
  }, [projectId]);

  const update = useCallback((partial: Partial<Project>) => {
    setProject((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...partial };
      saveProject(updated);
      return updated;
    });
  }, []);

  // steps: contributors, categories, then one per category
  const steps = useMemo(() => {
    if (!project) return [] as string[];
    return ['contributors', 'categories', ...project.categories.map((c) => `cat:${c.id}`)];
  }, [project]);

  const clampedIndex = Math.min(stepIndex, steps.length - 1);

  function paginate(dir: number) {
    if (dir > 0 && sharesBlocked) return;
    const next = clampedIndex + dir;
    if (next < 0 || next >= steps.length) return;
    setDirection(dir);
    setStepIndex(next);
  }

  function handleAmountChange(contributorId: string, categoryId: string, amount: number) {
    if (!project) return;
    const dists = [...project.distributions];
    const idx = dists.findIndex(
      (d) => d.contributorId === contributorId && d.categoryId === categoryId
    );
    if (idx >= 0) dists[idx] = { ...dists[idx], amount };
    else dists.push({ contributorId, categoryId, amount });
    update({ distributions: dists });
  }

  function handleExtraChange(categoryId: string, amount: number) {
    if (!project) return;
    update({
      categories: project.categories.map((c) =>
        c.id === categoryId ? { ...c, extraAmount: amount } : c
      ),
    });
  }

  function handleToggleShares(enabled: boolean) {
    if (!project) return;
    update({ sharesEnabled: enabled });
  }

  function handleDistributeByShares(
    categoryId: string,
    basisContributorId: string,
    amount: number
  ) {
    if (!project) return;
    update({ distributions: distributeByShares(project, categoryId, basisContributorId, amount) });
  }

  function handleContributorsChange(contributors: Project['contributors']) {
    if (!project) return;
    const removed = new Set(
      project.contributors.filter((c) => !contributors.find((n) => n.id === c.id)).map((c) => c.id)
    );
    const distributions = removed.size
      ? project.distributions.filter((d) => !removed.has(d.contributorId))
      : project.distributions;
    update({ contributors, distributions });
  }

  function handleCategoriesChange(categories: Project['categories']) {
    if (!project) return;
    const removed = new Set(
      project.categories.filter((c) => !categories.find((n) => n.id === c.id)).map((c) => c.id)
    );
    const distributions = removed.size
      ? project.distributions.filter((d) => !removed.has(d.categoryId))
      : project.distributions;
    update({ categories, distributions });
  }

  function handleReset() {
    if (!project) return;
    if (!confirm('Reset this entry? Contributors and quantities will be cleared and categories restored to defaults.'))
      return;
    update({ contributors: [], categories: makeDefaultCategories(), distributions: [] });
    setStepIndex(0);
  }

  if (!project) {
    return (
      <div className="min-h-[100dvh] bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500">Entry not found</p>
          <button onClick={onBack} className="mt-2 text-emerald-600 text-sm font-medium">Back</button>
        </div>
      </div>
    );
  }

  const currentStep = steps[clampedIndex];
  const isLast = clampedIndex === steps.length - 1;
  const progress = ((clampedIndex + 1) / steps.length) * 100;
  const sharesBlocked =
    currentStep === 'contributors' && (project.sharesEnabled ?? false) && !sharesValid(project);

  function renderStep() {
    if (currentStep === 'contributors') {
      return (
        <ContributorStep
          project={project!}
          contributors={project!.contributors}
          sharesEnabled={project!.sharesEnabled ?? false}
          onChange={handleContributorsChange}
          onToggleShares={handleToggleShares}
        />
      );
    }
    if (currentStep === 'categories') {
      return (
        <CategoryStep categories={project!.categories} onChange={handleCategoriesChange} />
      );
    }
    const catId = currentStep.replace('cat:', '');
    const category = project!.categories.find((c) => c.id === catId);
    if (!category) return null;
    const idx = project!.categories.findIndex((c) => c.id === catId);
    return (
      <CategoryDistributionStep
        project={project!}
        category={category}
        index={idx}
        total={project!.categories.length}
        sharesEnabled={project!.sharesEnabled ?? false}
        onAmountChange={handleAmountChange}
        onExtraChange={handleExtraChange}
        onDistributeByShares={handleDistributeByShares}
      />
    );
  }

  return (
    <div className="min-h-[100dvh] bg-gradient-to-b from-gray-50 to-gray-100 flex flex-col">
      {/* Top bar */}
      <div className="sticky top-0 z-20 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <div className="max-w-md mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={onBack}
              className="text-gray-400 hover:text-gray-600 p-1 -ml-1 active:scale-90 transition-transform"
              aria-label="Back to entries"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <div className="flex-1 min-w-0 text-center">
              <h1 className="font-semibold text-gray-900 truncate text-sm">{project.name}</h1>
            </div>
            <button
              onClick={() => setShowFull(true)}
              className="flex items-center gap-1 text-emerald-600 font-medium text-sm bg-emerald-50 px-3 py-1.5 rounded-full active:scale-95 transition-transform"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" /></svg>
              Full
            </button>
          </div>
          {/* Progress bar */}
          <div className="mt-3 h-1 bg-gray-100 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-emerald-500 rounded-full"
              animate={{ width: `${progress}%` }}
              transition={{ type: 'spring', damping: 30, stiffness: 200 }}
            />
          </div>
        </div>
      </div>

      {/* Step content */}
      <div className="flex-1 overflow-hidden">
        <div className="max-w-md mx-auto px-5 py-6">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={clampedIndex}
              custom={direction}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom nav */}
      <div className="sticky bottom-0 bg-white/80 backdrop-blur-lg border-t border-gray-100">
        <AnimatePresence>
          {sharesBlocked && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="max-w-md mx-auto px-5 pt-3">
                <div className="flex items-start gap-2 bg-amber-50 text-amber-800 rounded-xl px-3 py-2.5 text-xs leading-relaxed">
                  <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M5.07 19h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4a2 2 0 00-3.46 0L3.34 16c-.77 1.33.19 3 1.73 3z" /></svg>
                  <span>
                    Total shares must be an <strong>odd number</strong> (1, 3, 5, or 7) and at most {MAX_SHARES}.
                    You currently have <strong>{totalShares(project)}</strong>. Adjust the shares above to continue.
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="max-w-md mx-auto px-5 py-3 flex items-center gap-3">
          <button
            onClick={() => paginate(-1)}
            disabled={clampedIndex === 0}
            className="px-5 py-3.5 rounded-2xl font-semibold text-gray-600 bg-gray-100 disabled:opacity-30 active:scale-95 transition-all"
          >
            Back
          </button>
          {isLast ? (
            <button
              onClick={() => setShowFull(true)}
              className="flex-1 py-3.5 bg-emerald-600 text-white rounded-2xl font-semibold shadow-lg shadow-emerald-600/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              Finish · {fmt(grandTotal(project))} kg
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
            </button>
          ) : (
            <button
              onClick={() => paginate(1)}
              disabled={sharesBlocked}
              className="flex-1 py-3.5 bg-emerald-600 text-white rounded-2xl font-semibold shadow-lg shadow-emerald-600/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:active:scale-100 disabled:shadow-none disabled:cursor-not-allowed"
            >
              Continue
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
            </button>
          )}
        </div>
        <div className="max-w-md mx-auto px-5 pb-3 -mt-1">
          <button
            onClick={handleReset}
            className="w-full text-center text-xs text-gray-400 hover:text-red-500 transition-colors py-1"
          >
            Reset entry
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showFull && (
          <FullDistributionView
            project={project}
            onClose={() => setShowFull(false)}
            onAmountChange={handleAmountChange}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
