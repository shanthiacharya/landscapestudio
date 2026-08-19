'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/app/components/Navbar';
import { Check } from 'lucide-react';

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
      <Navbar onOpenVisualizer={() => {}} onNavigateToStudio={() => {}} />

      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-6 py-20">
          {/* Hero */}
          <div className="text-center mb-20">
            <h1 className="text-5xl font-serif-display font-bold mb-4">Simple, Transparent Pricing</h1>
            <p className="text-xl text-on-surface-variant max-w-2xl mx-auto">
              Start free, upgrade when you're ready to explore designs for your yard. No hidden fees, no subscriptions.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20 items-start">
            {/* Free Plan */}
            <div className="bg-white border-2 border-outline/30 rounded-3xl p-10 flex flex-col">
              <div className="mb-8">
                <div className="text-xs font-bold text-on-surface-variant uppercase mb-4">Explore</div>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-5xl font-bold">$0</span>
                  <span className="text-on-surface-variant">/month</span>
                </div>
                <p className="text-on-surface-variant">Experience the value before paying. Generate a few concepts and see what's possible.</p>
              </div>

              <button
                onClick={() => handleGetStarted('free')}
                className="w-full bg-surface border-2 border-outline/30 text-on-surface py-3 rounded-xl font-bold text-lg mb-8 hover:bg-outline/5 transition-colors"
              >
                Start Designing Free
              </button>

              <div className="border-t border-outline/20 pt-8 flex-1">
                <div className="text-xs font-bold text-on-surface-variant uppercase mb-6">Includes:</div>
                <div className="space-y-4">
                  {[
                    '3 yard concepts per month',
                    'Standard-resolution outputs',
                    'Watermarked downloads',
                    '1 saved yard project',
                    'Basic style presets',
                    'Basic sharing options',
                  ].map((feature) => (
                    <div key={feature} className="flex gap-3 items-start">
                      <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-on-surface">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Paid Plan */}
            <div className="bg-white border-2 border-primary rounded-3xl p-10 flex flex-col relative shadow-xl">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <div className="bg-primary text-white px-6 py-1 rounded-full text-xs font-bold uppercase">
                  Most Popular
                </div>
              </div>

              <div className="mb-8">
                <div className="text-xs font-bold text-primary uppercase mb-4">Yard Project</div>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-5xl font-bold">$29</span>
                  <span className="text-on-surface-variant">one-time</span>
                </div>
                <p className="text-on-surface-variant">Move from exploring to actually planning your yard project.</p>
              </div>

              <button
                onClick={() => handleGetStarted('paid')}
                className="w-full bg-primary text-white py-3 rounded-xl font-bold text-lg mb-8 hover:bg-primary-container transition-colors"
              >
                Get Started
              </button>

              <div className="border-t border-outline/20 pt-8 flex-1">
                <div className="text-xs font-bold text-on-surface-variant uppercase mb-6">Everything in Explore, plus:</div>
                <div className="space-y-4">
                  {[
                    '20 design explorations per project',
                    'Up to 5 yard projects',
                    'HD, watermark-free downloads',
                    'Front & backyard planning in one project',
                    'Save & compare concepts',
                    'Keep / Remove / Add editing controls',
                    'Yard goals & preferences',
                    'Location-aware plant guidance',
                    'Budget guidance & refinement',
                    'Maintenance preferences',
                    'Printable project brief',
                    'Contractor-shareable concept brief',
                    'Designs valid for 12 months',
                  ].map((feature) => (
                    <div key={feature} className="flex gap-3 items-start">
                      <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-on-surface">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* FAQ */}
          <div className="bg-white border border-outline/30 rounded-3xl p-10">
            <h2 className="text-3xl font-bold mb-10">Frequently Asked Questions</h2>

            <div className="space-y-8">
              {[
                {
                  q: 'What happens after I use my 3 free concepts?',
                  a: 'You can upgrade to Yard Project anytime to unlock 20 design explorations per project and all the refinement tools. Your free concepts don\'t disappear—they stay in your account for reference.',
                },
                {
                  q: 'Is $29 per project or per year?',
                  a: 'It\'s a one-time purchase. You get 12 months to explore and refine designs for up to 5 different yard projects. No monthly fees, no subscriptions.',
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
