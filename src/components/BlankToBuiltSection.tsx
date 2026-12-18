/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { BuildReelPlayer, type CustomSiteDraft } from './BuildReelPlayer.tsx';
import { LemonLogo } from './LemonLogo.tsx';
import { useLanguage } from '../i18n/LanguageContext.tsx';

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
  const { lang } = useLanguage();
  const isDe = lang === 'de';
  const [playgroundLaunchKey, setPlaygroundLaunchKey] = useState<number>(0);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPlaygroundLaunchKey((prev) => prev + 1);
    if (overlayRef.current) {
      overlayRef.current.scrollTop = 0;
    }
  }, [launchTrigger]);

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

  return (
    <div
      ref={overlayRef}
      id="demonstration"
      role="dialog"
      aria-modal="true"
      aria-label={isDe ? 'Interaktives Website-Studio von Lemon Marketing' : 'Lemon Interactive Website Studio'}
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
              aria-label={isDe ? 'Zurück zur Startseite von Lemon Marketing' : 'Return to Lemon Marketing main page'}
            >
              <LemonLogo size="sm" />
            </button>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] text-xs font-semibold text-neutral-200 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              aria-label={isDe ? 'Interaktives Website-Studio schließen' : 'Close interactive website studio'}
            >
              <span>{isDe ? 'Zurück zur Seite' : 'Back to site'}</span>
              <X size={14} />
            </button>
          )}
        </div>
      </header>

      {/* Studio Builder */}
      <main className="max-w-[1380px] mx-auto w-full px-4 sm:px-8 lg:px-10 py-6 sm:py-8">
        <BuildReelPlayer launchKey={playgroundLaunchKey} onStartProject={onStartProject} />
      </main>
    </div>
  );
};
