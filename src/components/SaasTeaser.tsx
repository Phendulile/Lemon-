/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, ArrowRight, Check, Shield } from 'lucide-react';
import { LemonMark } from './LemonLogo.tsx';

export const SaasTeaser: React.FC = () => {
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);

  const handleJoinWaitlist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setJoined(true);
  };

  return (
    <section className="py-20 px-6 border-t border-white/5 bg-[#0A0A0A] relative overflow-hidden">
      {/* Background ambient accents */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[38rem] h-[20rem] bg-[#D4F631]/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#141414] to-[#0D0D0D] p-8 sm:p-12 overflow-hidden relative">
          {/* Subtle grid watermark */}
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none opacity-40" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              {/* Unboxed editorial kicker */}
              <div className="flex items-center gap-2 text-xs font-semibold text-[#D4F631] uppercase tracking-[0.2em]">
                <Sparkles size={14} />
                <span>Proprietary Tooling · Coming Late 2026</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
                Lemon Engine: Automated GEO & Search Intelligence
              </h3>

              <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed max-w-xl">
                Originally built as internal proprietary tooling for our boutique agency clients,
                Lemon Engine monitors your brand&apos;s visibility, citation frequency, and algorithmic
                recommendations across ChatGPT, Perplexity, Gemini, and Claude in real time.
              </p>

              <div className="flex items-center gap-4 text-xs text-neutral-500 pt-2">
                <span className="flex items-center gap-1.5">
                  <Shield size={13} className="text-[#D4F631]" />
                  Zero third-party tracking
                </span>
                <span>·</span>
                <span>Private SaaS Alpha</span>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#090909] border border-white/10 rounded-2xl p-6">
              {joined ? (
                <div className="py-6 text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-[#D4F631]/20 text-[#D4F631] flex items-center justify-center mx-auto mb-2">
                    <Check size={20} />
                  </div>
                  <h4 className="text-base font-bold text-white">Waitlist Confirmed</h4>
                  <p className="text-xs text-neutral-400">
                    We will notify you when early access spots for Lemon Engine open up.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleJoinWaitlist} className="space-y-3">
                  <div className="flex items-center gap-2 mb-2">
                    <LemonMark size={20} />
                    <span className="text-xs font-bold text-white">Early Access Protocol</span>
                  </div>

                  <label htmlFor="saas-email" className="block text-[11px] text-neutral-400">
                    Be the first to access the standalone platform.
                  </label>

                  <div className="space-y-2">
                    <input
                      id="saas-email"
                      type="email"
                      required
                      placeholder="Enter your work email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors"
                    />

                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-[#D4F631] text-black font-bold text-xs tracking-wide hover:bg-[#c4e622] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Join Pilot Waitlist</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
