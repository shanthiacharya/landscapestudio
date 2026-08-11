import React from 'react';
import { FooterData } from '@/lib/types';
import { TreePine, Heart, Globe } from 'lucide-react';

interface FooterSectionProps {
  data: FooterData;
}

export const FooterSection: React.FC<FooterSectionProps> = ({ data }) => {
  return (
    <footer className="bg-on-surface text-surface-container-highest pt-16 pb-12 border-t border-outline/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

        {/* Top Footer Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start text-left">

          {/* Brand Col */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center">
                <TreePine className="w-6 h-6 text-surface-container-low" />
              </div>
              <span className="font-serif-display text-2xl font-bold tracking-tight text-white">
                Landscape<span className="text-inverse-primary">Studio</span>
              </span>
            </div>

            <p className="text-xs text-outline-variant leading-relaxed max-w-sm font-sans-body">
              {data.tagline}
            </p>

            <div className="flex items-center gap-2 text-xs text-outline">
              <Globe className="w-4 h-4 text-inverse-primary" />
              <span>Global USDA Microclimate Engine</span>
            </div>
          </div>

          {/* Links Cols */}
          <div className="md:col-span-8 grid grid-cols-3 gap-8">

            {/* Company Links */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-inverse-primary">
                Company
              </h4>
              <ul className="space-y-2 text-xs text-outline-variant">
                {data.links.company.map((link, idx) => (
                  <li key={idx}>
                    <a href="#" className="hover:text-white transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal Links */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-inverse-primary">
                Legal & Safety
              </h4>
              <ul className="space-y-2 text-xs text-outline-variant">
                {data.links.legal.map((link, idx) => (
                  <li key={idx}>
                    <a href="#" className="hover:text-white transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Social Links */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-inverse-primary">
                Social Media
              </h4>
              <ul className="space-y-2 text-xs text-outline-variant">
                {data.links.social.map((link, idx) => (
                  <li key={idx}>
                    <a href="#" className="hover:text-white transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

          </div>

        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-8 border-t border-outline/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-outline">
          <div>{data.copyright}</div>
          <div className="flex items-center gap-1 text-outline-variant">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-primary fill-current" />
            <span>for outdoor enthusiasts worldwide</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
