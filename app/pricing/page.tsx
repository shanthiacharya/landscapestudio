'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/app/components/Navbar';
import { Check, Minus } from 'lucide-react';

const EXPLORE_INCLUDED = [
  '3 yard concepts per month',
  'Standard-resolution outputs',
  'Watermarked downloads',
  '1 saved yard project',
  'Basic style presets',
  'Basic sharing options',
];

const EXPLORE_EXCLUDED = [
  'Unlimited design explorations',
  'Multiple yard projects',
  'HD watermark-free downloads',
  'Keep/Remove/Add editing tools',
  'Budget guidance & refinement',
];

const YARD_PROJECT_INCLUDED = [
  '20 design explorations per project',
  'Up to 5 yard projects',
  'HD, watermark-free downloads',
  'Front & backyard planning in one',
  'Save & compare concepts',
  'Keep / Remove / Add editing tools',
  'Location-aware plant guidance',
  'Budget guidance & refinement',
  'Maintenance preferences',
  'Printable project brief',
  'Contractor-shareable brief',
  'Designs valid for 12 months',
];

export default function PricingPage() {
  const router = useRouter();

  const handleGetStarted = (plan: 'free' | 'paid') => {
    if (plan === 'free') {
      router.push('/login');
    } else {
      router.push('/login?upgrade=true');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Navbar
        onOpenVisualizer={() => router.push('/builder')}
        onNavigateToStudio={() => router.push('/builder')}
      />

      <main className="flex-1">
        <div className="max-w-5xl mx-auto px-6 py-20">
          {/* Hero */}
          <div className="text-center mb-16">
            <h1 className="text-5xl font-serif-display font-bold mb-4">Simple, Honest Pricing</h1>
            <p className="text-xl text-on-surface-variant max-w-2xl mx-auto">
              Start free and explore. Upgrade to unlock unlimited designs and all the refinement tools when you&apos;re ready.
            </p>
          </div>

          {/* Two-column plan cards */}
          <div className="grid grid-cols-1 md:grid-cols-[1fr_1.1fr] gap-8 mb-20">
            {/* Explore */}
            <div className="bg-white border-2 border-outline/20 rounded-3xl p-8 md:p-10 flex flex-col">
              <div className="mb-8">
                <div className="text-sm font-bold text-on-surface-variant uppercase tracking-wide mb-4">Explore</div>
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-5xl font-bold">$0</span>
                </div>
                <p className="text-sm text-on-surface-variant">Experience the value. Generate concepts and explore what&apos;s possible.</p>
              </div>

              <button
                onClick={() => handleGetStarted('free')}
                className="w-full bg-surface border-2 border-outline/30 text-on-surface py-3.5 rounded-xl font-bold text-sm hover:bg-outline/5 transition-colors mb-8"
              >
                Start Designing Free
              </button>

              <div className="flex-1">
                <div className="text-xs font-bold text-on-surface-variant uppercase mb-5">Included</div>
                <div className="flex flex-col gap-4">
                  {EXPLORE_INCLUDED.map((label) => (
                    <div key={label} className="flex items-start gap-3 text-sm">
                      <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                      <span className="text-on-surface">{label}</span>
                    </div>
                  ))}
                  {EXPLORE_EXCLUDED.map((label) => (
                    <div key={label} className="flex items-start gap-3 text-sm">
                      <Minus className="w-4 h-4 text-on-surface-variant/40 mt-0.5 shrink-0" />
                      <span className="text-on-surface-variant/60 line-through">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Yard Project — featured */}
            <div className="relative bg-white border-2 border-primary rounded-3xl p-8 md:p-10 pt-10 flex flex-col shadow-[0_20px_60px_-15px_rgba(180,83,9,0.25)]">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white px-5 py-1.5 rounded-full text-xs font-bold uppercase whitespace-nowrap">
                Most Popular
              </div>

              <div className="mb-8">
                <div className="text-sm font-bold text-primary uppercase tracking-wide mb-4">Yard Project</div>
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-5xl font-bold">$29</span>
                  <span className="text-sm text-on-surface-variant">one-time</span>
                </div>
                <p className="text-sm text-on-surface-variant">Move from exploring to actually planning your yard project.</p>
              </div>

              <button
                onClick={() => handleGetStarted('paid')}
                className="w-full bg-primary text-white py-3.5 rounded-xl font-bold text-sm hover:bg-primary-container transition-colors mb-8"
              >
                Get Started
              </button>

              <div className="flex-1">
                <div className="text-xs font-bold text-on-surface-variant uppercase mb-5">Everything in Explore, plus</div>
                <div className="flex flex-col gap-4">
                  {YARD_PROJECT_INCLUDED.map((label) => (
                    <div key={label} className="flex items-start gap-3 text-sm">
                      <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                      <span className="text-on-surface">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* FAQ */}
          <div className="text-center mb-10 pb-10 border-b-2 border-outline/10">
            <h2 className="text-3xl font-bold mb-3">Questions?</h2>
            <p className="text-sm text-on-surface-variant">Here&apos;s what people ask most</p>
          </div>

          <div className="bg-white border border-outline/30 rounded-3xl p-10">
            <div className="space-y-8">
              {[
                {
                  q: 'What happens after I use my 3 free concepts?',
                  a: "You can upgrade to Yard Project anytime to unlock 20 design explorations per project and all the refinement tools. Your free concepts don't disappear—they stay in your account for reference.",
                },
                {
                  q: 'Is $29 per project or per year?',
                  a: "It's a one-time purchase. You get 12 months to explore and refine designs for up to 5 different yard projects. No monthly fees, no subscriptions.",
                },
                {
                  q: 'Can I create multiple projects?',
                  a: 'Yes! With Yard Project, you can create and manage up to 5 separate projects—backyard, front entrance, side patio, etc.—all within one $29 purchase.',
                },
                {
                  q: 'Can I share designs with my contractor?',
                  a: 'Absolutely. Yard Project includes a contractor-shareable concept brief that you can download and send to get quotes. No watermarks, HD quality.',
                },
              ].map(({ q, a }) => (
                <div key={q}>
                  <h3 className="font-bold text-lg mb-2">{q}</h3>
                  <p className="text-on-surface-variant leading-relaxed">{a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
