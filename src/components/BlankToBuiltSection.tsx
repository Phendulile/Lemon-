/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { BuildReelPlayer, type CustomSiteDraft } from './BuildReelPlayer.tsx';
import { CreatorWorkspaceVisual } from './CreatorWorkspaceVisual.tsx';
import { LemonLogo } from './LemonLogo.tsx';

interface BlankToBuiltSectionProps {
  onStartProject: (draft: CustomSiteDraft) => void;
  launchTrigger?: number;
  initialStep?: 'intro' | 'playground';
  onClose?: () => void;
}

export const BlankToBuiltSection: React.FC<BlankToBuiltSectionProps> = ({
  onStartProject,
  launchTrigger = 0,
  initialStep = 'playground',
  onClose,
}) => {
  const [studioStep, setStudioStep] = useState<'intro' | 'playground'>(initialStep);
  const [playgroundLaunchKey, setPlaygroundLaunchKey] = useState<number>(0);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Sync initial step and reset scroll each time the studio popup page opens
  useEffect(() => {
    setStudioStep(initialStep);
    if (initialStep === 'playground') {
      setPlaygroundLaunchKey((prev) => prev + 1);
    }
    if (overlayRef.current) {
      overlayRef.current.scrollTop = 0;
    }
  }, [launchTrigger, initialStep]);

  // Escape closes nested popups (preview / color picker) before closing the studio dialog
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const openPreviewDialog = document.querySelector('[role="dialog"][aria-label="Finished website preview"]');
      const openColorDialog = document.querySelector('[role="dialog"][aria-label="Full color picker"]');
      if (openPreviewDialog || openColorDialog) return;
      onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleEnterPlayground = () => {
    setStudioStep('playground');
    setPlaygroundLaunchKey((prev) => prev + 1);
    if (overlayRef.current) {
      overlayRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div
      ref={overlayRef}
      id="demonstration"
      role="dialog"
      aria-modal="true"
      aria-label="Lemon Interactive Website Studio"
      className="fixed inset-0 z-50 bg-[#080808] overflow-y-auto"
    >
      {/* Dedicated Top Studio Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0A0A]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F631] rounded-lg"
              aria-label="Return to Lemon Marketing main page"
            >
              <LemonLogo size="sm" />
            </button>
          </div>

          {/* Back to site */}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] text-xs font-semibold text-neutral-200 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              aria-label="Close interactive website studio"
            >
              <span>Back to site</span>
              <X size={14} />
            </button>
          )}
        </div>
      </header>

      {/* Page Body */}
      <main className="max-w-[1380px] mx-auto w-full px-4 sm:px-8 lg:px-10 py-6 sm:py-8">
        {studioStep === 'intro' ? (
          /* STEP 1: Dedicated Popup Intro — Someone at a Computer Creating a Website + Interactive Arrow to Play Around */
          <div className="min-h-[calc(100vh-9rem)] flex items-center max-w-6xl mx-auto">
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              {/* Left: Animated Creator at Computer Workspace */}
              <div className="lg:col-span-7">
                <CreatorWorkspaceVisual onEnterPlayground={handleEnterPlayground} />
              </div>

              {/* Right: Editorial Guidance + Interactive Arrow CTA */}
              <div className="lg:col-span-5 space-y-6">
                <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631]">
                  Lemon Interactive Studio
                </div>

                <h2
                  className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.08]"
                  style={{ textWrap: 'balance' }}
                >
                  From an empty screen to your own live website.
                </h2>

                <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-md">
                  First see how a clean layout comes together on screen—then follow the interactive arrow to jump into the builder, drop in your logo and photos, and customize everything live.
                </p>

                {/* Interactive Arrow Card / Directional Trigger */}
                <div className="pt-2 space-y-4">
                  <button
                    type="button"
                    onClick={handleEnterPlayground}
                    className="group w-full sm:w-auto flex items-center justify-between gap-6 p-2 pl-6 pr-2.5 rounded-full bg-[#D4F631] text-[#0A0A0A] hover:bg-[#c4e622] active:scale-[0.99] transition-all duration-200 cursor-pointer shadow-2xl shadow-[#D4F631]/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <span className="font-extrabold text-sm sm:text-base tracking-tight whitespace-nowrap">
                      Go play around in the builder
                    </span>
                    <span className="w-11 h-11 rounded-full bg-[#0A0A0A] text-[#D4F631] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:translate-x-1">
                      <ArrowRight size={20} className="stroke-[2.5]" />
                    </span>
                  </button>

                  {/* Drawn Guiding Arrow Hint */}
                  <button
                    type="button"
                    onClick={handleEnterPlayground}
                    className="group flex items-center gap-3 text-xs font-mono text-neutral-400 hover:text-[#D4F631] transition-colors cursor-pointer pl-1"
                  >
                    <svg
                      width="48"
                      height="20"
                      viewBox="0 0 48 20"
                      fill="none"
                      className="text-[#D4F631] transition-transform duration-200 group-hover:translate-x-1.5"
                      aria-hidden="true"
                    >
                      <path
                        d="M2 10 H43 M36 4 L44 10 L36 16"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>Click the arrow or screen to start customizing live</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* STEP 2: Interactive Website Studio Playground */
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStudioStep('intro')}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-neutral-400 hover:text-[#D4F631] transition-colors cursor-pointer"
                >
                  <ArrowLeft size={13} />
                  <span>Workspace intro</span>
                </button>
                <span aria-hidden="true" className="text-neutral-700">·</span>
                <span className="text-sm font-bold text-white">
                  Customize your website live
                </span>
              </div>

              <span className="text-[11px] font-mono text-neutral-400">
                Click any text to edit · Drag move handles to shift · Drop logo for brand colours
              </span>
            </div>

            <BuildReelPlayer launchKey={playgroundLaunchKey} onStartProject={onStartProject} />
          </div>
        )}
      </main>
    </div>
  );
};
