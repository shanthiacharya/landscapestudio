'use client';

import React, { useState } from 'react';
import { HowItWorksStep } from '@/lib/types';
import { Camera, Compass, Sparkles, FileSpreadsheet, ArrowRight, CheckCircle2 } from 'lucide-react';

interface HowItWorksSectionProps {
  steps: HowItWorksStep[];
  onTryStep: () => void;
}

export const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({ steps, onTryStep }) => {
  const [activeStep, setActiveStep] = useState<number>(1);

  const stepIcons = [
    <Camera className="w-6 h-6" key="1" />,
    <Compass className="w-6 h-6" key="2" />,
    <Sparkles className="w-6 h-6" key="3" />,
    <FileSpreadsheet className="w-6 h-6" key="4" />
  ];

  const stepVisuals = [
    {
      step: 1,
      badge: "Step 1: Property Capture",
      title: "Instant Yard Boundary Mapping",
      detail: "Upload a photo from your smartphone camera or enter your property address to fetch high-resolution overhead satellite mapping.",
      image: "https://images.unsplash.com/photo-1684867430916-ede9dc95eca5?auto=format&fit=crop&w=1000&q=80"
    },
    {
      step: 2,
      badge: "Step 2: Preference Matching",
      title: "Climate & Aesthetic Selection",
      detail: "Select from popular landscape aesthetics (Zen, Cottage, Modern Xeriscape, Tropical) and specify your exact USDA hardiness zone and sunlight patterns.",
      image: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1000&q=80"
    },
    {
      step: 3,
      badge: "Step 3: Intelligent 3D Synthesis",
      title: "Photorealistic 3D Spatial Rendering",
      detail: "Our proprietary spatial design engine places climate-compatible trees, shrubs, pathways, lighting, and hardscaping in harmony with your yard's elevation.",
      image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80"
    },
    {
      step: 4,
      badge: "Step 4: Actionable Output",
      title: "Nursery List & PDF Cost Estimate",
      detail: "Get an exact list of plants with local nursery availability, care schedules, and itemized PDF estimates for DIY execution or contractor bidding.",
      image: "https://images.unsplash.com/photo-1688396538097-af54bb314ab6?auto=format&fit=crop&w=1000&q=80"
    }
  ];

  const currentVisual = stepVisuals.find(v => v.step === activeStep) || stepVisuals[0];

  return (
    <section id="how-it-works" className="py-20 md:py-28 bg-surface-container-low border-y border-outline/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-highest border border-outline/20 text-xs font-semibold text-secondary">
            <span>Simple 4-Step Process</span>
          </div>
          <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-normal text-on-surface tracking-tight">
            How Landscape Studio Works
          </h2>
          <p className="text-base sm:text-lg text-on-surface-variant font-sans-body">
            From initial photo to complete contractor-ready landscape plan in four seamless steps.
          </p>
        </div>

        {/* 4 Steps Grid & Visual Interactive Display */}
        <div className="grid lg:grid-cols-12 gap-8 items-stretch">

          {/* Left Column: 4 Step Cards */}
          <div className="lg:col-span-6 space-y-4 flex flex-col justify-between">
            {steps.map((item, index) => {
              const isActive = activeStep === item.step;
              return (
                <div
                  key={item.step}
                  onClick={() => setActiveStep(item.step)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white border-primary shadow-md ring-1 ring-primary/30'
                      : 'bg-surface-container/80 border-outline/15 hover:bg-white/80 hover:border-outline/30'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {/* Step Number Circle */}
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 font-bold transition-colors ${
                        isActive
                          ? 'bg-primary text-white shadow-xs'
                          : 'bg-surface-container-highest text-secondary'
                      }`}
                    >
                      {stepIcons[index] || item.step}
                    </div>

                    <div className="flex-1 space-y-1 text-left">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                          Step 0{item.step}
                        </span>
                        {isActive && (
                          <span className="text-[11px] font-medium bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 rounded-full flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-on-tertiary-fixed-variant" /> Active
                          </span>
                        )}
                      </div>

                      <h3 className="font-serif-display text-xl font-bold text-on-surface">
                        {item.title}
                      </h3>

                      <p className="text-sm text-on-surface-variant leading-relaxed font-sans-body">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Step Live Preview Card */}
          <div className="lg:col-span-6">
            <div className="h-full rounded-2xl bg-white border border-outline/20 p-6 shadow-lg flex flex-col justify-between space-y-6">

              <div className="space-y-3">
                <div className="inline-block px-3 py-1 rounded-md bg-surface-container-low text-primary text-xs font-semibold">
                  {currentVisual.badge}
                </div>
                <h3 className="font-serif-display text-2xl font-semibold text-on-surface">
                  {currentVisual.title}
                </h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  {currentVisual.detail}
                </p>
              </div>

              {/* Step Image */}
              <div className="relative aspect-16/10 rounded-xl overflow-hidden border border-outline/20">
                <img
                  src={currentVisual.image}
                  alt={currentVisual.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-4">
                  <div className="text-white text-xs font-medium flex items-center justify-between w-full">
                    <span>Interactive Landscape Studio Preview</span>
                    <span className="bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px]">
                      Step {activeStep} of 4
                    </span>
                  </div>
                </div>
              </div>

              {/* CTA Action */}
              <button
                onClick={onTryStep}
                className="w-full py-3.5 rounded-xl bg-tertiary text-white text-sm font-semibold hover:bg-tertiary-container transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                <span>Try Step {activeStep} in Playground</span>
                <ArrowRight className="w-4 h-4" />
              </button>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
