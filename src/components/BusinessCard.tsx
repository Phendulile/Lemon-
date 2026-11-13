/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LemonLogo, LemonMark } from './LemonLogo.tsx';
import { MARCEL_PROFILE, generateVCard } from '../utils/vcard.ts';
import { Phone, Mail, Globe, Download, Copy, Check, RotateCw, ExternalLink } from 'lucide-react';

interface BusinessCardProps {
  onOpenContact?: () => void;
}

export const BusinessCard: React.FC<BusinessCardProps> = ({ onOpenContact }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = (text: string, fieldName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col items-center">
      {/* 3D Interactive Card Container */}
      <div
        className="relative w-full aspect-[1.75/1] min-h-[260px] sm:min-h-[300px] cursor-pointer group perspective-1000 select-none"
        onClick={() => setIsFlipped(!isFlipped)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsFlipped(!isFlipped);
          }
        }}
        aria-label="Click to flip business card"
      >
        <div
          className={`relative w-full h-full duration-700 transition-transform preserve-3d rounded-2xl shadow-2xl ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
          style={{
            transformStyle: 'preserve-3d',
            transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            transition: 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* FRONT FACE (Dark Matte Luxury Card) */}
          <div
            className="absolute inset-0 w-full h-full rounded-2xl p-6 sm:p-8 flex flex-col justify-between overflow-hidden border border-white/10 bg-[#0F0F0F] backface-hidden"
            style={{
              backfaceVisibility: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
            }}
          >
            {/* Subtle background grain & ambient glow */}
            <div className="absolute -top-24 -right-24 w-56 h-56 rounded-full bg-[#D4F631]/10 blur-3xl pointer-events-none" />
            
            <div className="flex items-center justify-between z-10">
              <span className="text-[11px] uppercase tracking-[0.25em] text-neutral-500 font-medium">
                Online Point of Contact
              </span>
              <span className="text-xs text-neutral-400 flex items-center gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                <RotateCw size={12} className="animate-spin-slow" />
                Flip Card
              </span>
            </div>

            {/* Center: Prominent Brand Logo */}
            <div className="my-auto z-10">
              <LemonLogo size="lg" />
              <p className="text-xs text-neutral-400 mt-2 font-light tracking-wide max-w-xs">
                Websites · SEO &amp; GEO · AI Integration · Digital Systems
              </p>
            </div>

            <div className="flex items-center justify-between text-xs text-neutral-500 z-10 pt-2 border-t border-white/5">
              <span>Boutique Digital Growth &amp; Technology Agency</span>
              <span className="text-[#D4F631] font-mono text-[11px]">Digital growth. Made simple.</span>
            </div>
          </div>

          {/* BACK FACE (Crisp Minimalist White Business Card) */}
          <div
            className="absolute inset-0 w-full h-full rounded-2xl p-6 sm:p-8 flex flex-col justify-between overflow-hidden border border-neutral-300 bg-[#FAF9F6] text-neutral-900 backface-hidden"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
            }}
          >
            {/* Peeking large neon lemon graphic matching the photo */}
            <div className="absolute -bottom-8 -right-8 w-44 h-44 sm:w-52 sm:h-52 opacity-95 pointer-events-none">
              <svg viewBox="0 0 100 100" fill="none" className="w-full h-full drop-shadow-sm">
                <path
                  d="M48 92C32 92 18 78 18 60C18 38 42 22 56 16C54 26 50 34 50 40C68 40 82 54 82 70C82 82 72 92 58 92C54 92 50.5 91 48 92Z"
                  fill="#D4F631"
                />
                <circle cx="50" cy="62" r="14" fill="#FAF9F6" />
                <path
                  d="M58 20C62 10 74 6 84 8C86 18 80 28 70 32C62 34 58 26 58 20Z"
                  fill="#D4F631"
                />
              </svg>
            </div>

            {/* Top: Name & Title (Exact from the photo) */}
            <div className="z-10 flex justify-between items-start">
              <div>
                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950 font-sans">
                  {MARCEL_PROFILE.name}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 font-semibold mt-0.5 tracking-normal">
                  {MARCEL_PROFILE.role}
                </p>
              </div>

              <span className="text-[11px] text-neutral-400 flex items-center gap-1 opacity-70">
                <RotateCw size={11} /> Flip
              </span>
            </div>

            {/* Contact details list */}
            <div className="z-10 flex flex-col gap-2 my-auto text-xs sm:text-[14px] font-medium text-neutral-800">
              {/* Email */}
              <div
                onClick={(e) => copyToClipboard(MARCEL_PROFILE.email, 'email', e)}
                className="group/item flex items-center gap-2 hover:text-neutral-950 cursor-pointer w-fit"
                title="Click to copy email"
              >
                <Mail size={14} className="text-neutral-500 group-hover/item:text-neutral-950" />
                <span className="font-sans">{MARCEL_PROFILE.email}</span>
                {copiedField === 'email' ? (
                  <Check size={12} className="text-emerald-600" />
                ) : (
                  <Copy size={11} className="opacity-0 group-hover/item:opacity-60" />
                )}
              </div>

              {/* Phone */}
              <div
                onClick={(e) => copyToClipboard(MARCEL_PROFILE.phone, 'phone', e)}
                className="group/item flex items-center gap-2 hover:text-neutral-950 cursor-pointer w-fit"
                title="Click to copy phone"
              >
                <Phone size={14} className="text-neutral-500 group-hover/item:text-neutral-950" />
                <span className="font-sans font-medium">{MARCEL_PROFILE.phone}</span>
                {copiedField === 'phone' ? (
                  <Check size={12} className="text-emerald-600" />
                ) : (
                  <Copy size={11} className="opacity-0 group-hover/item:opacity-60" />
                )}
              </div>

              {/* Website */}
              <a
                href={MARCEL_PROFILE.website}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="group/item flex items-center gap-2 hover:text-neutral-950 w-fit"
              >
                <Globe size={14} className="text-neutral-500 group-hover/item:text-neutral-950" />
                <span className="font-sans">www.lemon-marketing.de</span>
                <ExternalLink size={10} className="opacity-40 group-hover/item:opacity-100" />
              </a>
            </div>

            {/* Bottom Bar: Lemon logo */}
            <div className="z-10 flex items-end justify-between pt-1">
              <span className="text-[10px] text-neutral-400 font-mono">Lemon™ Marketing</span>
              <span className="text-[10px] text-neutral-400">Germany · Remote</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Controls for the Card */}
      <div className="flex flex-wrap items-center justify-center gap-3 mt-4 text-xs">
        <button
          onClick={() => setIsFlipped(!isFlipped)}
          className="px-3.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
        >
          <RotateCw size={13} />
          <span>Flip to {isFlipped ? 'Front' : 'Details'}</span>
        </button>

        <button
          onClick={() => generateVCard(MARCEL_PROFILE)}
          className="px-3.5 py-1.5 rounded-lg bg-[#D4F631] text-black font-semibold hover:bg-[#c3e723] transition-colors inline-flex items-center gap-1.5 shadow-sm whitespace-nowrap cursor-pointer"
        >
          <Download size={13} />
          <span>Save Contact (.vcf)</span>
        </button>

        <a
          href={`tel:${MARCEL_PROFILE.phone.replace(/\s+/g, '')}`}
          className="px-3.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <Phone size={13} />
          <span>Call Direct</span>
        </a>

        {onOpenContact && (
          <button
            onClick={onOpenContact}
            className="px-3.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Mail size={13} />
            <span>Send Message</span>
          </button>
        )}
      </div>

      {copiedField && (
        <p className="text-[11px] text-[#D4F631] mt-2 font-mono">
          ✓ {copiedField.toUpperCase()} copied to clipboard
        </p>
      )}
    </div>
  );
};
