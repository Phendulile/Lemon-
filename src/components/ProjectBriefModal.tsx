/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { ProjectBriefFlow } from './ProjectBriefFlow.tsx';
import { useLanguage } from '../i18n/LanguageContext.tsx';

interface ProjectBriefModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialService?: string;
  initialWebsite?: string;
  initialCompany?: string;
  initialMessage?: string;
}

export const ProjectBriefModal: React.FC<ProjectBriefModalProps> = ({
  isOpen,
  onClose,
  initialService,
  initialWebsite,
  initialCompany,
  initialMessage,
}) => {
  const { lang } = useLanguage();

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-sm animate-hero-whisper"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'de' ? 'Projektanfrage' : 'Project brief query'}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#0C0C0C] shadow-2xl animate-panel-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle top lime ambient sheen */}
        <div
          className="pointer-events-none h-24 w-full absolute top-0 inset-x-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(212, 246, 49, 0.14) 0%, transparent 72%)',
          }}
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={onClose}
          className="sticky top-4 float-right mr-4 mt-4 z-20 p-2 rounded-full bg-neutral-900/90 text-neutral-400 hover:text-white border border-white/10 transition-colors cursor-pointer"
          aria-label={lang === 'de' ? 'Projektanfrage schließen' : 'Close project brief'}
        >
          <X size={18} />
        </button>

        <div className="relative p-6 sm:p-9 clear-both">
          <ProjectBriefFlow
            initialService={initialService}
            initialWebsite={initialWebsite}
            initialCompany={initialCompany}
            initialMessage={initialMessage}
            onSuccessClose={onClose}
          />
        </div>
      </div>
    </div>
  );
};
