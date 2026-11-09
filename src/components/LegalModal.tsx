/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Shield } from 'lucide-react';
import { MARCEL_PROFILE } from '../utils/vcard.ts';

interface LegalModalProps {
  type: 'impressum' | 'privacy' | null;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ type, onClose }) => {
  if (!type) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#0F0F0F] p-8 text-neutral-300 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          aria-label="Close dialog"
        >
          <X size={20} />
        </button>

        {type === 'impressum' ? (
          <div className="space-y-6 text-sm leading-relaxed">
            <div className="flex items-center gap-2 text-[#D4F631] text-xs font-mono uppercase tracking-wider">
              <Shield size={14} />
              <span>Legal Notice / Impressum</span>
            </div>

            <h3 className="text-2xl font-bold text-white tracking-tight">
              Angaben gemäß § 5 TMG
            </h3>

            <div className="space-y-1 text-neutral-300">
              <p className="font-semibold text-white">Lemon Marketing</p>
              <p>Vertreten durch: {MARCEL_PROFILE.name}</p>
              <p>Position: {MARCEL_PROFILE.role}</p>
              <p>Deutschland</p>
            </div>

            <div className="space-y-1 pt-2 border-t border-white/10">
              <h4 className="font-semibold text-white">Kontakt</h4>
              <p>Telefon: {MARCEL_PROFILE.phone}</p>
              <p>E-Mail: {MARCEL_PROFILE.email}</p>
              <p>Website: {MARCEL_PROFILE.website}</p>
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10 text-xs text-neutral-400">
              <h4 className="font-semibold text-white">Verantwortlich für den Inhalt nach § 55 Abs. 2 RStV</h4>
              <p>Marcel Sandweg, Lemon Marketing</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6 text-sm leading-relaxed">
            <div className="flex items-center gap-2 text-[#D4F631] text-xs font-mono uppercase tracking-wider">
              <Shield size={14} />
              <span>Datenschutz / Privacy</span>
            </div>

            <h3 className="text-2xl font-bold text-white tracking-tight">
              Datenschutzerklärung
            </h3>

            <p className="text-neutral-300">
              Der Schutz Ihrer persönlichen Daten ist für uns von höchster Bedeutung. Diese Website
              fungiert als digitale Visitenkarte und Kontaktpunkt für Lemon Marketing.
            </p>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <h4 className="font-semibold text-white">1. Erhebung und Speicherung personenbezogener Daten</h4>
              <p className="text-xs text-neutral-400">
                Wenn Sie unser Kontaktformular nutzen oder uns per E-Mail kontaktieren, werden Ihre
                Angaben (Name, E-Mail-Adresse, Nachricht) ausschließlich zur Bearbeitung Ihrer Anfrage
                genutzt. Es erfolgt keine Weitergabe an unbefugte Dritte oder Werbenetzwerke.
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <h4 className="font-semibold text-white">2. Cookies und Tracking</h4>
              <p className="text-xs text-neutral-400">
                Diese Web-Applikation setzt keine aggressiven Tracking-Cookies oder Werbe-Pixel ein.
                Wir halten uns an die DSGVO-Vorgaben und das Prinzip der Datenminimierung (&bdquo;Less is more&ldquo;).
              </p>
            </div>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-white/10 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Schließen
          </button>
        </div>
      </div>
    </div>
  );
};
