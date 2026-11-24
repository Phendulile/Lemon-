/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { X, Shield } from 'lucide-react';
import { IMPRINT_LEGAL } from '../config/contact.ts';

interface LegalModalProps {
  type: 'impressum' | 'privacy' | null;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ type, onClose }) => {
  useEffect(() => {
    if (!type) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [type, onClose]);

  if (!type) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={type === 'impressum' ? 'Legal Information' : 'Privacy Policy'}
    >
      <div
        className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#0F0F0F] p-8 text-neutral-300 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
          aria-label="Close dialog"
        >
          <X size={20} />
        </button>

        {type === 'impressum' ? (
          <div className="space-y-6 text-sm leading-relaxed">
            <div className="flex items-center gap-2 text-[#D4F631] text-xs font-mono uppercase tracking-wider">
              <Shield size={14} />
              <span>Legal Notice · Impressum</span>
            </div>

            <h3 className="text-2xl font-bold text-white tracking-tight">
              Legal Information (according to § 5 TMG)
            </h3>

            <div className="space-y-1 text-neutral-300">
              <p className="font-semibold text-white">{IMPRINT_LEGAL.company}</p>
              <p>Represented by: {IMPRINT_LEGAL.representative}</p>
              <p>{IMPRINT_LEGAL.location}</p>
            </div>

            <div className="space-y-1 pt-2 border-t border-white/10">
              <h4 className="font-semibold text-white">Direct Contact</h4>
              <p>Phone: {IMPRINT_LEGAL.phone}</p>
              <p>Email: {IMPRINT_LEGAL.email}</p>
              <p>Website: {IMPRINT_LEGAL.website}</p>
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10 text-xs text-neutral-400">
              <h4 className="font-semibold text-white">Editorial Responsibility (§ 55 Abs. 2 RStV)</h4>
              <p>
                {IMPRINT_LEGAL.representative}, {IMPRINT_LEGAL.company}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6 text-sm leading-relaxed">
            <div className="flex items-center gap-2 text-[#D4F631] text-xs font-mono uppercase tracking-wider">
              <Shield size={14} />
              <span>Privacy Policy</span>
            </div>

            <h3 className="text-2xl font-bold text-white tracking-tight">
              Privacy &amp; Data Protection
            </h3>

            <p className="text-neutral-300">
              Protecting your personal data is a priority. This website serves as the digital home and contact point for Lemon Marketing.
            </p>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <h4 className="font-semibold text-white">1. Contact Enquiry Details</h4>
              <p className="text-xs text-neutral-400">
                Information entered in the contact form (such as your name, email address, website, and project notes) is used solely to help prepare and send your enquiry directly from your device. We do not sell, rent, or share enquiry details with third-party advertising networks.
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <h4 className="font-semibold text-white">2. Cookies &amp; Analytics</h4>
              <p className="text-xs text-neutral-400">
                This application does not deploy invasive advertising pixels or cross-site tracking cookies, following strict GDPR data-minimisation principles.
              </p>
            </div>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-white/10 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
