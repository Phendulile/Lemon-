/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ArrowRight, ChevronDown, MessageSquare, Users, Handshake } from 'lucide-react';

interface PhilosophySectionProps {
  onContactClick?: () => void;
}

const CLIENT_FAQS = [
  {
    question: 'New website or improve my existing one?',
    answer:
      'Either. We can speed up and clarify your current site, or rebuild from scratch.',
  },
  {
    question: 'How long does a website take?',
    answer:
      'Typically 3 to 6 weeks with clear milestones from day one.',
  },
  {
    question: 'What is SEO vs. Maps vs. GEO?',
    answer:
      'SEO ranks pages on Google, Maps drives local discovery, and GEO helps AI tools like ChatGPT quote you accurately.',
  },
  {
    question: 'Do you handle hosting and updates?',
    answer:
      'Yes—domain setup, hosting help, and ongoing maintenance after launch.',
  },
];

export const PhilosophySection: React.FC<PhilosophySectionProps> = ({ onContactClick }) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const whyLemonValues = [
    {
      number: '01',
      title: 'Simple',
      description: 'Plain language and clear scope.',
    },
    {
      number: '02',
      title: 'Smart',
      description: 'Built for Google, Maps, and AI.',
    },
    {
      number: '03',
      title: 'Fast',
      description: 'Lightweight pages built for speed.',
    },
    {
      number: '04',
      title: 'Human',
      description: 'Real conversations, face-to-face meetings, and direct collaboration.',
    },
    {
      number: '05',
      title: 'Results-driven',
      description: 'Focused on trust and enquiries.',
    },
  ];

  const handleContactScroll = () => {
    if (onContactClick) {
      onContactClick();
    } else {
      const el = document.getElementById('contact');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="about"
      className="scroll-mt-20 py-16 sm:py-20 lg:py-28 px-5 sm:px-10 lg:px-20 border-t border-white/5 bg-[#080808]"
    >
      <div className="max-w-7xl mx-auto w-full space-y-16 lg:space-y-24">
        {/* Part A: About Us & Our Personal Approach */}
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631] mb-4">
                About Us
              </div>
              <h2
                className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.05]"
                style={{ textWrap: 'balance' }}
              >
                Digital marketing. <br />
                <span className="text-[#D4F631]">Made personal.</span>
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <p className="text-base sm:text-lg text-neutral-200 leading-relaxed font-medium">
                We are a boutique digital marketing agency built on close client relationships and a genuinely personal approach.
              </p>
              <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
                While much of the industry leans on automation, we still believe great results come from people working closely together. Every website and visibility setup is shaped through real conversations, face-to-face meetings, and hands-on collaboration with the people actually doing the work.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10 pt-8 lg:mt-12 lg:pt-10 border-t border-white/10">
            <div className="p-6 rounded-2xl border border-white/10 bg-[#0E0E0E] space-y-3 hover:border-[#D4F631]/40 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-neutral-900 border border-white/10 flex items-center justify-center text-[#D4F631]">
                <MessageSquare size={17} />
              </div>
              <h3 className="text-base font-bold text-white">Real Conversations</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Open, honest discussions in plain language—we listen carefully to your business before recommending a single step.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-white/10 bg-[#0E0E0E] space-y-3 hover:border-[#D4F631]/40 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-neutral-900 border border-white/10 flex items-center justify-center text-[#D4F631]">
                <Users size={17} />
              </div>
              <h3 className="text-base font-bold text-white">Face-to-Face Meetings</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Meet directly with the people crafting your site—in person or on video—so you always have a familiar face and direct contact.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-white/10 bg-[#0E0E0E] space-y-3 hover:border-[#D4F631]/40 transition-colors sm:col-span-2 lg:col-span-1">
              <div className="w-9 h-9 rounded-xl bg-neutral-900 border border-white/10 flex items-center justify-center text-[#D4F631]">
                <Handshake size={17} />
              </div>
              <h3 className="text-base font-bold text-white">Close Collaboration</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                We build side by side with you from first idea through launch and ongoing updates—tailored partnership, never one-size-fits-all.
              </p>
            </div>
          </div>
        </div>

        {/* Part B: Why Lemon (Simple, Smart, Fast, Human, Results-driven) */}
        <div className="pt-12 lg:pt-16 border-t border-white/5">
          <div className="mb-8 sm:mb-12">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631] mb-3">
              Why Lemon Marketing
            </div>
            <h3
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Digital growth made simple.
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {whyLemonValues.map((val) => (
              <div
                key={val.number}
                className="p-6 rounded-2xl border border-white/10 bg-[#0E0E0E] flex flex-col justify-between hover:border-[#D4F631]/40 transition-colors"
              >
                <div>
                  <span className="font-mono text-xs font-bold text-[#D4F631] tabular-nums">
                    {val.number}
                  </span>
                  <h4 className="text-lg font-bold text-white mt-3 mb-2">
                    {val.title}
                  </h4>
                  <p className="text-sm text-neutral-400 leading-relaxed">
                    {val.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Part C: Common Client Questions (Plain-Language FAQ) */}
        <div className="pt-12 lg:pt-16 border-t border-white/5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631]">
                Common Questions
              </div>
              <h3
                className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight"
                style={{ textWrap: 'balance' }}
              >
                Common questions.
              </h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Quick answers on websites, SEO, Maps, and AI search.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-white/10 border-t border-b border-white/10">
              {CLIENT_FAQS.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={idx} className="py-1">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group focus-visible:outline-none"
                    >
                      <span
                        className={`text-sm sm:text-base font-bold transition-colors ${
                          isOpen ? 'text-[#D4F631]' : 'text-white group-hover:text-[#D4F631]'
                        }`}
                      >
                        {faq.question}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 text-neutral-400 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#D4F631]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-5 pr-8 text-sm text-neutral-300 leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Part D: Final Contact Prompt */}
        <div className="p-8 sm:p-12 rounded-2xl border border-[#D4F631]/25 bg-[#0E0E0E] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-2xl">
            <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              Talk directly with us.
            </h3>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              Share what you have in mind—a real person on our team will review it personally and follow up with clear next steps.
            </p>
          </div>

          <button
            onClick={handleContactScroll}
            className="px-8 py-4 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold text-sm tracking-wide hover:bg-[#c4e622] active:scale-[0.98] transition-all inline-flex items-center gap-2 shadow-xl shadow-[#D4F631]/15 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Let&apos;s talk</span>
            <ArrowRight size={16} className="stroke-[2.5]" />
          </button>
        </div>
      </div>
    </section>
  );
};
