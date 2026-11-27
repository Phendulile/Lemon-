/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';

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
      description: 'Real conversations with the people building your site.',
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
      className="scroll-mt-20 py-24 sm:py-32 px-6 sm:px-12 lg:px-20 border-t border-white/5 bg-[#080808]"
    >
      <div className="max-w-7xl mx-auto w-full space-y-24">
        {/* Part A: About Us & Our Focused Approach */}
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center pb-14 border-b border-white/5">
            <div className="lg:col-span-6">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631] mb-4">
                About Lemon Marketing
              </div>
              <h2
                className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.05]"
                style={{ textWrap: 'balance' }}
              >
                Digital marketing. <br />
                <span className="text-[#D4F631]">Made personal.</span>
              </h2>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <p className="text-base sm:text-lg text-neutral-200 leading-relaxed font-medium">
                We are a boutique digital marketing agency built on close client relationships and real, personal contact.
              </p>
              <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
                While much of the industry leans on automation, our work is hands-on and human-led—every website and campaign is handled directly by real people you can talk to anytime, from our first conversation through ongoing growth.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/10">
                <div className="space-y-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#D4F631]">
                    Personal Contact
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    Human-led, not automated—you speak directly with the people crafting your site.
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#D4F631]">
                    Close Client Relationship
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    Tailored work built closely alongside you, never one-size-fits-all.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Part B: Why Lemon (Simple, Smart, Fast, Human, Results-driven) */}
        <div className="pt-16 border-t border-white/5">
          <div className="mb-12">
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
        <div className="pt-16 border-t border-white/5">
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
