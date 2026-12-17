/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { X, Shield } from 'lucide-react';
import { IMPRINT_LEGAL } from '../config/contact.ts';
import { useLanguage } from '../i18n/LanguageContext.tsx';

interface LegalModalProps {
  type: 'impressum' | 'privacy' | null;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ type, onClose }) => {
  const { lang } = useLanguage();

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
      aria-label={
        type === 'impressum'
          ? 'Impressum'
          : lang === 'de'
          ? 'Datenschutz'
          : 'Privacy Policy'
      }
    >
      <div
        className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#0F0F0F] p-8 text-neutral-300 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
          aria-label={lang === 'de' ? 'Dialog schließen' : 'Close dialog'}
        >
          <X size={20} />
        </button>

        {type === 'impressum' ? (
          <div className="space-y-6 text-sm leading-relaxed">
            <div className="flex items-center gap-2 text-[#D4F631] text-xs font-mono uppercase tracking-wider">
              <Shield size={14} />
              <span>Impressum</span>
            </div>

            <h3 className="text-2xl font-bold text-white tracking-tight">
              Angaben gemäß § 5 DDG
            </h3>

            <div className="space-y-1 text-neutral-300">
              <p className="font-semibold text-white">{IMPRINT_LEGAL.company}</p>
              <p>{IMPRINT_LEGAL.street}</p>
              <p>{IMPRINT_LEGAL.postalCity}</p>
              <p>{IMPRINT_LEGAL.country}</p>
            </div>

            <div className="space-y-1 pt-2 border-t border-white/10">
              <h4 className="font-semibold text-white">Geschäftsführer:</h4>
              <p>{IMPRINT_LEGAL.representative}</p>
            </div>

            <div className="space-y-1 pt-2 border-t border-white/10">
              <h4 className="font-semibold text-white">Kontakt:</h4>
              <p>E-Mail: {IMPRINT_LEGAL.email}</p>
              <p>Telefon: {IMPRINT_LEGAL.phone}</p>
            </div>

            <div className="space-y-1 pt-2 border-t border-white/10">
              <h4 className="font-semibold text-white">Handelsregister:</h4>
              <p>{IMPRINT_LEGAL.registerCourt}</p>
              <p>{IMPRINT_LEGAL.registerNumber}</p>
            </div>

            <div className="space-y-1 pt-2 border-t border-white/10">
              <h4 className="font-semibold text-white">
                Umsatzsteuer-Identifikationsnummer gemäß § 27a UStG:
              </h4>
              <p className="font-mono tabular-nums">{IMPRINT_LEGAL.vatId}</p>
            </div>

            <div className="space-y-1 pt-2 border-t border-white/10">
              <h4 className="font-semibold text-white">Gerichtsstand:</h4>
              <p>{IMPRINT_LEGAL.jurisdiction}</p>
            </div>
          </div>
        ) : lang === 'de' ? (
          <div className="space-y-6 text-sm leading-relaxed">
            <div className="flex items-center gap-2 text-[#D4F631] text-xs font-mono uppercase tracking-wider">
              <Shield size={14} />
              <span>Datenschutz</span>
            </div>

            <h3 className="text-2xl font-bold text-white tracking-tight">
              Datenschutzerklärung
            </h3>

            <p className="text-neutral-300">
              Der Schutz Ihrer persönlichen Daten ist uns wichtig. Nachfolgend informieren wir Sie kompakt darüber, wie auf dieser Website mit Ihren Angaben umgegangen wird.
            </p>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <h4 className="font-semibold text-white">1. Kontaktformular &amp; Anfragen</h4>
              <p className="text-xs text-neutral-400">
                Die von Ihnen im Kontaktformular gemachten Angaben (z. B. E-Mail-Adresse, Telefonnummer, Website und Nachricht) verwenden wir ausschließlich zur Bearbeitung Ihrer Anfrage. Eine Weitergabe oder ein Verkauf an Dritte zu Werbezwecken erfolgt nicht.
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <h4 className="font-semibold text-white">2. Cookies &amp; Analyse</h4>
              <p className="text-xs text-neutral-400">
                Diese Website verzichtet auf Werbe-Pixel und websiteübergreifendes Tracking – im Sinne einer konsequenten Datensparsamkeit nach DSGVO.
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
            {lang === 'de' ? 'Schließen' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
