import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

interface UsageState {
  used: number;
  limit: number;
  tier: 'free' | 'paid';
  canGenerate: boolean;
  isLoading: boolean;
}

export function useConceptUsage(userId?: string) {
  const [usage, setUsage] = useState<UsageState>({
    used: 0,
    limit: 3,
    tier: 'free',
    canGenerate: true,
    isLoading: true,
  });

  useEffect(() => {
    if (!userId) return;
    loadUsage(userId);
  }, [userId]);

  const loadUsage = async (uid: string) => {
    try {
      const supabase = createClient();
      if (!supabase) return;

      // Get user profile
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('subscription_tier')
        .eq('id', uid);

      if (profileError) {
        console.error('Failed to fetch profile:', profileError);
        return;
      }

      if (!profile || profile.length === 0) {
        console.warn('User profile not found, assuming free tier');
        setUsage({
          used: 0,
          limit: 3,
          tier: 'free',
          canGenerate: true,
          isLoading: false,
        });
        return;
      }

      const profileData = profile[0];

      const tier = profileData.subscription_tier;

      // For paid tier, unlimited concepts
      if (tier === 'paid') {
        setUsage({
          used: 0,
          limit: Infinity,
          tier: 'paid',
          canGenerate: true,
          isLoading: false,
        });
        return;
      }

      // For free tier, check 30-day usage
      const { data: authUser } = await supabase.auth.getUser();
      if (!authUser.user) return;

      const signupDate = new Date(authUser.user.created_at);
      const now = new Date();
      const daysSinceSignup = Math.floor(
        (now.getTime() - signupDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      const currentCycle = Math.floor(daysSinceSignup / 30);

      const { data: usageData } = await supabase
        .from('usage_tracking')
        .select('concept_count')
        .eq('user_id', uid)
        .eq('cycle_number', currentCycle)
        .single();

      const used = usageData?.concept_count ?? 0;

      setUsage({
        used,
        limit: 3,
        tier: 'free',
        canGenerate: used < 3,
        isLoading: false,
      });
    } catch (error) {
      console.error('Error loading usage:', error);
      setUsage((prev) => ({ ...prev, isLoading: false }));
    }
  };

  const incrementUsage = async (userId: string) => {
    if (usage.tier === 'paid') return; // Paid users don't track

    try {
      const supabase = createClient();
      if (!supabase) return;

      const { data: authUser } = await supabase.auth.getUser();
      if (!authUser.user) return;

      const signupDate = new Date(authUser.user.created_at);
      const now = new Date();
      const daysSinceSignup = Math.floor(
        (now.getTime() - signupDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      const currentCycle = Math.floor(daysSinceSignup / 30);

      // Get current usage
      const { data: usageData } = await supabase
        .from('usage_tracking')
        .select('concept_count')
        .eq('user_id', userId)
        .eq('cycle_number', currentCycle)
        .single();

      if (usageData) {
        // Update existing record
        await supabase
          .from('usage_tracking')
          .update({ concept_count: usageData.concept_count + 1 })
          .eq('user_id', userId)
          .eq('cycle_number', currentCycle);
      } else {
        // Create new record
        await supabase.from('usage_tracking').insert({
          user_id: userId,
          cycle_number: currentCycle,
          concept_count: 1,
        });
      }

      // Update local state
      setUsage((prev) => ({
        ...prev,
        used: prev.used + 1,
        canGenerate: prev.used + 1 < 3,
      }));
    } catch (error) {
      console.error('Error incrementing usage:', error);
    }
  };

  return { usage, incrementUsage, refetch: loadUsage };
}
