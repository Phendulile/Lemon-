/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X } from 'lucide-react';
import { BuildReelPlayer, type CustomSiteDraft } from './BuildReelPlayer.tsx';

interface BlankToBuiltSectionProps {
  onStartProject: (draft: CustomSiteDraft) => void;
  launchTrigger?: number;
  onClose?: () => void;
}

export const BlankToBuiltSection: React.FC<BlankToBuiltSectionProps> = ({
  onStartProject,
  launchTrigger = 0,
  onClose,
}) => {
  return (
    <section
      id="demonstration"
      className="scroll-mt-20 py-24 sm:py-32 px-6 sm:px-12 lg:px-20 border-t border-white/5 bg-[#080808]"
    >
      <div className="max-w-7xl mx-auto w-full">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631] mb-3">
              From Blank to Built
            </div>
            <h2
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              See how your own website comes to life.
            </h2>
          </div>

          <div className="flex flex-col sm:items-end gap-3">
            <p className="text-sm text-neutral-400 max-w-md lg:text-right leading-relaxed">
              Pick a template, add your logo, and watch your site build live.
            </p>
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-mono text-neutral-500">
                Lemon Interactive Studio · Concept preview
              </span>
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] text-xs font-medium text-neutral-300 hover:text-white transition-colors cursor-pointer"
                  aria-label="Hide interactive website studio"
                >
                  <X size={13} />
                  <span>Hide studio</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Native Responsive Interactive Website Studio */}
        <BuildReelPlayer launchKey={launchTrigger} onStartProject={onStartProject} />
      </div>
    </section>
  );
};
