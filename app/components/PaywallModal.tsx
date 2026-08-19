'use client';

import React from 'react';
import { X, Sparkles } from 'lucide-react';

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: () => void;
}

export const PaywallModal: React.FC<PaywallModalProps> = ({
  isOpen,
  onClose,
  onUpgrade,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-on-surface">You've used your free concepts</h2>
            <p className="text-on-surface-variant mt-2">
              Great news! You've hit your monthly limit of 3 free concepts.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-on-surface-variant hover:text-on-surface transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-primary/10 border border-primary/20 rounded-2xl p-6">
          <div className="text-center space-y-2">
            <Sparkles className="w-8 h-8 text-primary mx-auto" />
            <p className="font-bold text-on-surface">Unlock unlimited explorations</p>
            <p className="text-sm text-on-surface-variant">
              Upgrade to Yard Project for $29 one-time and get unlimited design concepts.
            </p>
          </div>
        </div>

        <div className="space-y-3 bg-surface rounded-2xl p-6">
          <p className="text-sm font-bold text-on-surface-variant uppercase mb-4">What you'll unlock:</p>
          <ul className="space-y-2">
            {[
              '20 design explorations per project',
              'Up to 5 yard projects',
              'HD, watermark-free downloads',
              'Keep/Remove/Add editing controls',
              'Location-aware plant guidance',
              'Budget guidance & refinement',
            ].map((feature) => (
              <li key={feature} className="flex gap-2 items-start text-sm">
                <span className="text-primary font-bold">✓</span>
                <span className="text-on-surface">{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onClose}
            className="py-3 rounded-xl border border-outline/30 text-on-surface font-bold hover:bg-surface transition-colors"
          >
            Maybe Later
          </button>
          <button
            onClick={onUpgrade}
            className="py-3 rounded-xl bg-primary text-white font-bold hover:bg-primary-container transition-colors"
          >
            Upgrade Now
          </button>
        </div>

        <p className="text-xs text-on-surface-variant text-center">
          One-time purchase. No monthly fees, no subscriptions.
        </p>
      </div>
    </div>
  );
};
