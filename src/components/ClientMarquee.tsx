/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, X } from 'lucide-react';

interface ClientItem {
  id: 'soluna' | 'atw' | 'kintscher';
  name: string;
  shortName: string;
  websiteUrl?: string;
  imagePreview?: string;
}

const CLIENTS: ClientItem[] = [
  {
    id: 'soluna',
    name: 'Soluna — Homes & Lifestyle',
    shortName: 'Soluna',
    imagePreview: '/assets/aistudio/image_cbbf52a0.png',
  },
  {
    id: 'atw',
    name: 'ATW GmbH — Typenoffener Meisterbetrieb',
    shortName: 'ATW GmbH',
    websiteUrl: 'https://atw-berlin.com/',
  },
  {
    id: 'kintscher',
    name: 'Kintscher Immobilien GmbH',
    shortName: 'Kintscher Immobilien',
    websiteUrl: 'https://kintscher-immobilien.de/',
  },
];

const SolunaLogo: React.FC = () => (
  <svg
    viewBox="0 0 180 68"
    className="h-11 sm:h-12 w-auto block text-white/90 transition-colors duration-300"
    fill="none"
    aria-hidden="true"
  >
    <g
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      className="soluna-sun opacity-75 transition-all duration-300"
    >
      <path d="M77 21C74 17 72 13 73 9" />
      <path d="M84 17C83 12 84 8 87 5" />
      <path d="M92 16C94 11 97 8 100 6" />
      <path d="M73 28C68 25 65 22 63 18" />
      <path d="M72 34C67 33 63 31 60 28" />
    </g>
    <g className="soluna-brand transition-colors duration-300">
      <path
        d="M107 14C99.5 14 93.5 20 93.5 27.5C93.5 35 99.5 41 107 41C111.5 41 115.5 38.8 118 35.4C115.8 36.8 113.2 37.5 110.4 37.5C103.8 37.5 98.5 32.2 98.5 25.6C98.5 20.6 101.6 16.3 106 14.5C106.3 14.2 106.7 14 107 14Z"
        fill="currentColor"
      />
      <path
        d="M52 43.5C68 38 82 39 95 42C106 44.5 117 44 128 40"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M64 46.5C77 42.5 89 43.5 101 45.5C110 47 119 46.5 127 43.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.75"
      />
      <text
        x="90"
        y="58.5"
        textAnchor="middle"
        fill="currentColor"
        fontSize="15"
        fontFamily="Georgia, 'Times New Roman', serif"
        letterSpacing="3.2"
      >
        SOLUNA
      </text>
      <line x1="22" y1="64.5" x2="42" y2="64.5" stroke="currentColor" strokeWidth="0.75" opacity="0.65" />
      <text
        x="90"
        y="66.3"
        textAnchor="middle"
        fill="currentColor"
        fontSize="5.4"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="1.8"
        opacity="0.88"
      >
        HOMES &amp; LIFESTYLE
      </text>
      <line x1="138" y1="64.5" x2="158" y2="64.5" stroke="currentColor" strokeWidth="0.75" opacity="0.65" />
    </g>
  </svg>
);

const AtwLogo: React.FC = () => (
  <span className="relative inline-block shrink-0">
    <img
      src="/assets/aistudio/atw-logos_0847081c.png"
      alt="ATW GmbH — Typenoffener Meisterbetrieb"
      className="client-logo-white h-10 sm:h-11 w-auto object-contain block [filter:url(#atw-white)] opacity-95 transition-opacity duration-300"
      draggable={false}
    />
    <img
      src="/assets/aistudio/atw-logos_0847081c.png"
      alt=""
      aria-hidden="true"
      className="client-logo-color absolute inset-0 h-10 sm:h-11 w-auto object-contain block [filter:brightness(1.32)_contrast(1.02)_drop-shadow(0_0_0.6px_rgba(255,255,255,0.85))] opacity-0 transition-opacity duration-300"
      draggable={false}
    />
  </span>
);

const KintscherLogo: React.FC = () => (
  <span className="relative inline-block shrink-0">
    <img
      src="/assets/aistudio/Kintscher-immobilien_dc1de8fd.png"
      alt="Kintscher Immobilien GmbH"
      className="client-logo-white h-7 sm:h-[30px] w-auto object-contain block brightness-0 invert opacity-90 transition-opacity duration-300"
      draggable={false}
    />
    <img
      src="/assets/aistudio/Kintscher-immobilien_dc1de8fd.png"
      alt=""
      aria-hidden="true"
      className="client-logo-color absolute inset-0 h-7 sm:h-[30px] w-auto object-contain block [filter:brightness(1.75)_contrast(1.05)] opacity-0 transition-opacity duration-300"
      draggable={false}
    />
  </span>
);

const renderClientSvg = (id: ClientItem['id']) => {
  switch (id) {
    case 'soluna':
      return <SolunaLogo />;
    case 'atw':
      return <AtwLogo />;
    case 'kintscher':
      return <KintscherLogo />;
  }
};

export const ClientMarquee: React.FC = () => {
  const [activeClient, setActiveClient] = useState<ClientItem | null>(null);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  const openClientPopup = (client: ClientItem) => {
    setIframeLoaded(false);
    setActiveClient(client);
  };

  useEffect(() => {
    if (!activeClient) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveClient(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeClient]);

  const trackItems = [...CLIENTS, ...CLIENTS];

  const renderGroup = (groupKey: string, ariaHidden?: boolean) => (
    <div
      key={groupKey}
      aria-hidden={ariaHidden}
      className="flex shrink-0 items-center gap-10 sm:gap-16 lg:gap-20 pr-10 sm:pr-16 lg:pr-20"
    >
      {trackItems.map((client, idx) => {
        const key = `${groupKey}-${client.id}-${idx}`;
        return (
          <button
            key={key}
            type="button"
            onClick={() => openClientPopup(client)}
            title={`Preview ${client.shortName}`}
            aria-label={ariaHidden ? undefined : `Preview ${client.name}`}
            tabIndex={ariaHidden ? -1 : undefined}
            className="client-logo-btn inline-flex items-center text-white/90 hover:text-white transition-colors duration-300 shrink-0 select-none drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFFF00] rounded-lg px-1 py-0.5"
          >
            {renderClientSvg(client.id)}
          </button>
        );
      })}
    </div>
  );

  const modalMarkup =
    activeClient && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 lg:p-6 bg-black/85 backdrop-blur-sm"
            onClick={() => setActiveClient(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activeClient.name}
          >
            <div
              className={`relative w-full max-w-6xl rounded-2xl border border-white/15 bg-[#0B0B0B] shadow-2xl flex flex-col overflow-hidden ${
                activeClient.websiteUrl
                  ? 'h-[84dvh] sm:h-[88dvh] lg:h-[88vh]'
                  : 'h-auto max-h-[84dvh] sm:max-h-[86dvh]'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Minimalist Close Handle Bar Only */}
              <div className="h-10 sm:h-11 px-3 sm:px-4 bg-[#0B0B0B] border-b border-white/10 flex items-center justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveClient(null)}
                  aria-label="Close client preview"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Popup Content: Live Embedded Client Website Only (or Soluna Showcase) */}
              {activeClient.websiteUrl ? (
                <div className="relative flex-1 min-h-0 bg-white">
                  {!iframeLoaded && (
                    <div className="absolute inset-0 bg-[#0B0B0B] flex flex-col items-center justify-center gap-3 text-neutral-300 z-10 px-6 text-center">
                      <Loader2 size={24} className="animate-spin text-[#DFFF00]" />
                      <div className="text-xs font-mono text-neutral-400">
                        {activeClient.websiteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                      </div>
                    </div>
                  )}
                  <iframe
                    src={activeClient.websiteUrl}
                    title={`${activeClient.shortName} website`}
                    onLoad={() => setIframeLoaded(true)}
                    className="w-full h-full border-0 bg-white block"
                    loading="eager"
                  />
                </div>
              ) : (
                activeClient.imagePreview && (
                  <div className="w-full bg-[#FAF8F2] flex items-center justify-center p-6 sm:p-10">
                    <img
                      src={activeClient.imagePreview}
                      alt={activeClient.name}
                      className="max-h-[65dvh] max-w-full w-auto object-contain"
                    />
                  </div>
                )
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className="w-full">
      <svg aria-hidden="true" className="absolute w-0 h-0 overflow-hidden pointer-events-none">
        <defs>
          <filter id="atw-white">
            <feColorMatrix
              type="matrix"
              values="
                1.15 0.35 0.58 0 0
                1.15 0.35 0.58 0 0
                1.15 0.35 0.58 0 0
                0    0    0    1 0"
            />
          </filter>
        </defs>
      </svg>

      <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-neutral-500 mb-2.5">
        Trusted by our clients
      </div>

      <div
        className="relative w-full overflow-hidden py-1 [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)]"
        role="region"
        aria-label="Client logos"
      >
        <div className="flex w-max items-center animate-client-marquee hover:[animation-play-state:paused] will-change-transform">
          {renderGroup('primary')}
          {renderGroup('duplicate', true)}
        </div>
      </div>

      {modalMarkup}
    </div>
  );
};
