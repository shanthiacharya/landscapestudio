'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { TreePine, Sparkles, ArrowRight, User, LogOut } from 'lucide-react';
import { useAuth } from './AuthProvider';

interface NavbarProps {
  onOpenVisualizer: () => void;
  onNavigateToStudio?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenVisualizer, onNavigateToStudio }) => {
  const router = useRouter();
  const { user, loading, signOut } = useAuth();

  const handleStudioClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onNavigateToStudio) {
      onNavigateToStudio();
    } else {
      onOpenVisualizer();
    }
  };

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    router.push('/');
  };

  const handleLogout = async () => {
    await signOut();
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-surface/90 border-b border-outline/15 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <a href="#" onClick={handleLogoClick} className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <TreePine className="w-6 h-6 text-surface-container-low" />
          </div>
          <div>
            <span className="font-serif-display text-2xl font-bold tracking-tight text-on-surface flex items-center gap-1.5">
              Landscape<span className="text-primary">Studio</span>
            </span>
            <span className="block text-[10px] font-medium tracking-widest uppercase text-on-surface-variant/80 -mt-1">
              Outdoor Design Engine
            </span>
          </div>
        </a>

        {/* Navigation Links - Only show when not logged in */}
        {!user && (
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-on-surface">
            <a href="#how-it-works" className="hover:text-primary transition-colors py-1">
              How It Works
            </a>
            <button
              onClick={handleStudioClick}
              className="hover:text-primary transition-colors py-1 flex items-center gap-1 text-primary font-bold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Studio Engine
            </button>
            <Link href="/pricing" className="hover:text-primary transition-colors py-1">
              Pricing
            </Link>
            <a href="#faq" className="hover:text-primary transition-colors py-1">
              FAQ
            </a>
          </nav>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          {!loading && (
            user ? (
              <div className="hidden sm:flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-container-low text-xs font-semibold text-on-surface-variant">
                  <User className="w-3.5 h-3.5 text-primary" />
                  {user.email}
                </span>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl text-on-surface-variant hover:text-primary hover:bg-surface-container-low transition-colors cursor-pointer"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-on-surface hover:text-primary transition-colors cursor-pointer"
              >
                Sign In
              </Link>
            )
          )}
          <button
            onClick={handleStudioClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container transition-all shadow-sm hover:shadow-md active:scale-98 cursor-pointer"
          >
            <span>{user ? 'Go to Studio' : 'Start Designing Free'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
