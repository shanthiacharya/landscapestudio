'use client';

import React, { useState } from 'react';
import { TestimonialItem } from '@/lib/types';
import { Star, UserCheck, Sparkles } from 'lucide-react';

interface TestimonialsSectionProps {
  testimonials: TestimonialItem[];
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({ testimonials }) => {
  const [currentIndex] = useState(0);

  const avatars = [
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80"
  ];

  return (
    <section className="py-20 md:py-28 bg-surface-container-low border-y border-outline/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-highest border border-outline/20 text-xs font-semibold text-secondary">
            <Sparkles className="w-4 h-4 text-primary" />
            <span>Customer Success Stories</span>
          </div>
          <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-normal text-on-surface tracking-tight">
            Loved by Homeowners & Landscape Pros
          </h2>
          <p className="text-base sm:text-lg text-on-surface-variant font-sans-body">
            See how LandscapeAI turns backyard visions into reality while saving time and nursery budget.
          </p>
        </div>

        {/* Testimonials 3-Card Grid */}
        <div className="grid md:grid-cols-3 gap-8 items-stretch text-left">
          {testimonials.map((item, idx) => (
            <div
              key={idx}
              className={`p-8 rounded-2xl bg-white border border-outline/20 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6 ${
                idx === currentIndex ? 'ring-2 ring-primary/40 scale-[1.02]' : ''
              }`}
            >
              <div className="space-y-4">

                {/* Highlight Badge */}
                <div className="flex items-center justify-between">
                  <span className="inline-block px-3 py-1 rounded-full bg-surface-container-low text-primary text-xs font-bold border border-outline/15">
                    {item.highlight}
                  </span>

                  {/* 5-Star Rating */}
                  <div className="flex items-center gap-1 text-primary">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                </div>

                {/* Quote Text */}
                <p className="text-sm sm:text-base text-on-surface leading-relaxed font-serif-display italic">
                  &ldquo;{item.quote}&rdquo;
                </p>

              </div>

              {/* Author Footer */}
              <div className="pt-4 border-t border-outline/15 flex items-center gap-3">
                <img
                  src={avatars[idx] || avatars[0]}
                  alt={item.author}
                  className="w-11 h-11 rounded-full object-cover border-2 border-primary"
                />
                <div>
                  <span className="block font-bold text-sm text-on-surface font-sans-body">
                    {item.author}
                  </span>
                  <span className="text-xs text-on-surface-variant flex items-center gap-1">
                    <UserCheck className="w-3 h-3 text-tertiary" /> Verified User
                  </span>
                </div>
              </div>

            </div>
          ))}
        </div>

        {/* Overall Ratings Banner */}
        <div className="mt-14 max-w-xl mx-auto p-4 rounded-xl bg-surface-container border border-outline/20 text-center text-xs text-on-surface-variant flex items-center justify-center gap-3">
          <div className="flex items-center gap-1 text-primary">
            <Star className="w-4 h-4 fill-current" />
            <span className="font-bold text-on-surface">4.9 / 5.0</span>
          </div>
          <span>•</span>
          <span>Based on 1,400+ homeowner & pro landscape design reviews</span>
        </div>

      </div>
    </section>
  );
};
