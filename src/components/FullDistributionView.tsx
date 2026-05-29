import { motion } from 'motion/react';
import type { Project } from '../types';
import DistributionTable from './DistributionTable';
import ContributorSummaryCards from './ContributorSummaryCards';
import FinalSummaryTable from './FinalSummaryTable';
import PDFExportButton from './PDFExportButton';
import PrintButton from './PrintButton';

interface Props {
  project: Project;
  onClose: () => void;
  onAmountChange: (contributorId: string, categoryId: string, amount: number) => void;
}

export default function FullDistributionView({ project, onClose, onAmountChange }: Props) {
  const empty = !project.contributors.length || !project.categories.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: '100%' }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: '100%' }}
      transition={{ type: 'spring', damping: 32, stiffness: 320 }}
      className="fixed inset-0 z-50 bg-gray-50 overflow-y-auto"
    >
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="flex items-center gap-1 text-emerald-600 font-medium active:scale-95 transition-transform"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
            Done
          </button>
          <h2 className="font-semibold text-gray-900 truncate">Full Distribution</h2>
          <div className="flex gap-2">
            <PDFExportButton project={project} />
            <PrintButton />
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-6 pb-16">
        {empty ? (
          <div className="text-center py-20 text-gray-400">
            <div className="text-5xl mb-3">📋</div>
            <p>Add contributors and categories to see the distribution.</p>
          </div>
        ) : (
          <>
            <DistributionTable project={project} onAmountChange={onAmountChange} />
            <ContributorSummaryCards project={project} />
            <FinalSummaryTable project={project} />
          </>
        )}
      </div>
    </motion.div>
  );
}
