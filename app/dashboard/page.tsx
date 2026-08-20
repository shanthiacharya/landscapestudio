'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Navbar } from '@/app/components/Navbar';
import { Loader2, Plus, Zap } from 'lucide-react';

interface Project {
  id: string;
  project_name: string;
  space_type?: string;
  yard_size?: string;
  created_at: string;
}

interface UserProfile {
  subscription_tier: 'free' | 'paid';
  projects_created_count: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [usage, setUsage] = useState({ used: 0, limit: 3 });
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const supabase = createClient();
      if (!supabase) {
        router.push('/login');
        return;
      }

      // Get current user
      const { data: { user: authUser }, error: userError } = await supabase.auth.getUser();
      if (userError || !authUser) {
        router.push('/login');
        return;
      }
      setUser(authUser);

      // Fetch user profile
      let { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('subscription_tier, projects_created_count')
        .eq('id', authUser.id)
        .single();

      // If profile doesn't exist, create it
      if (profileError || !profile) {
        console.log('Creating user profile...');
        const { data: newProfile, error: insertError } = await supabase
          .from('user_profiles')
          .insert({
            id: authUser.id,
            subscription_tier: 'free',
            projects_created_count: 0,
          })
          .select()
          .single();

        if (insertError) {
          console.error('Failed to create profile:', insertError);
        } else {
          profile = newProfile;
        }
      }

      if (profile) {
        setUserProfile(profile);
      }

      // Fetch user's projects
      let { data: projectsData, error: projectsError } = await supabase
        .from('projects')
        .select('id, project_name, space_type, yard_size, created_at')
        .eq('user_id', authUser.id)
        .order('created_at', { ascending: false });

      // If no projects exist, create default project
      if (!projectsError && (!projectsData || projectsData.length === 0)) {
        console.log('Creating default project...');

        // Check if "My First Yard" already exists
        const { data: existingProject } = await supabase
          .from('projects')
          .select('project_name')
          .eq('user_id', authUser.id)
          .ilike('project_name', 'My First Yard%')
          .order('project_name', { ascending: false })
          .limit(1);

        let projectName = 'My First Yard';
        if (existingProject && existingProject.length > 0) {
          // Check if it's "My First Yard" or "My First Yard N"
          const lastProject = existingProject[0].project_name;
          const match = lastProject.match(/My First Yard(?: (\d+))?/);
          if (match) {
            const num = match[1] ? parseInt(match[1]) + 1 : 2;
            projectName = `My First Yard ${num}`;
          }
        }

        const { data: newProject, error: insertError } = await supabase
          .from('projects')
          .insert({
            user_id: authUser.id,
            project_name: projectName,
            space_type: 'Backyard Patio',
          })
          .select();

        if (insertError) {
          console.error('Failed to create project:', insertError);
        } else if (newProject) {
          projectsData = newProject;
        }
      }

      if (!projectsError && projectsData) {
        setProjects(projectsData);
      }

      // Fetch current usage (free tier only)
      if (profile?.subscription_tier === 'free') {
        const now = new Date();
        const signupDate = new Date(authUser.created_at);
        const daysSinceSignup = Math.floor((now.getTime() - signupDate.getTime()) / (1000 * 60 * 60 * 24));
        const currentCycle = Math.floor(daysSinceSignup / 30);

        const { data: usageData, error: usageError } = await supabase
          .from('usage_tracking')
          .select('concept_count')
          .eq('user_id', authUser.id)
          .eq('cycle_number', currentCycle)
          .single();

        if (!usageError && usageData) {
          setUsage({ used: usageData.concept_count, limit: 3 });
        }
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenProject = (projectId: string) => {
    router.push(`/builder?project_id=${projectId}`);
  };

  const handleCreateProject = () => {
    if (userProfile?.subscription_tier === 'free' && projects.length >= 1) {
      alert('Free tier limited to 1 project. Upgrade to create more.');
      return;
    }
    // TODO: Open create project modal
    console.log('Create project');
  };

  const handleLogout = async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
      router.push('/');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Navbar onOpenVisualizer={() => {}} onNavigateToStudio={() => {}} />

      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-6 py-12">
          {/* Header */}
          <div className="flex items-center justify-between mb-12">
            <div>
              <h1 className="text-4xl font-serif-display font-bold mb-2">Your Yard Projects</h1>
              <p className="text-on-surface-variant">Create a new project to explore designs for different areas of your yard</p>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm text-on-surface-variant hover:text-primary transition-colors"
            >
              Logout
            </button>
          </div>

          {/* Usage Meter (Free Tier) */}
          {userProfile?.subscription_tier === 'free' && (
            <div className="bg-white border-2 border-outline/30 rounded-2xl p-6 mb-12">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs font-semibold text-on-surface-variant uppercase mb-2">Free Tier</p>
                  <p className="text-lg font-bold">Design Concepts Used This Month</p>
                </div>
                <button className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary-container transition-colors">
                  Upgrade to Yard Project
                </button>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex-1 h-2 bg-outline/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${(usage.used / usage.limit) * 100}%` }}
                  />
                </div>
                <span className="text-lg font-bold whitespace-nowrap">{usage.used} of {usage.limit}</span>
              </div>
            </div>
          )}

          {/* Projects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <div key={project.id} className="bg-white border border-outline/30 rounded-2xl overflow-hidden hover:shadow-lg transition-shadow">
                <div className="h-40 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-4xl text-primary/40">
                  🏡
                </div>
                <div className="p-6">
                  <h3 className="font-bold text-lg mb-1">{project.project_name}</h3>
                  <p className="text-sm text-on-surface-variant mb-4">{project.space_type || 'Yard project'}</p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleOpenProject(project.id)}
                      className="flex-1 bg-primary text-white py-2 rounded-lg text-sm font-semibold hover:bg-primary-container transition-colors"
                    >
                      Open Project
                    </button>
                    <button className="flex-1 bg-surface border border-outline/30 text-on-surface py-2 rounded-lg text-sm font-semibold hover:border-primary transition-colors">
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Create New Project Card */}
            <button
              onClick={handleCreateProject}
              className="bg-white border-2 border-dashed border-outline/30 rounded-2xl p-8 flex flex-col items-center justify-center hover:border-primary hover:bg-surface transition-colors cursor-pointer"
            >
              <Plus className="w-12 h-12 text-primary mb-4" />
              <p className="font-bold text-lg mb-1">Create New Project</p>
              <p className="text-sm text-on-surface-variant">Design a different area</p>
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 mt-12">
            <div className="bg-white border border-outline/30 rounded-2xl p-6 text-center">
              <div className="text-4xl font-bold text-primary mb-2">{projects.length}</div>
              <p className="text-sm text-on-surface-variant">Total Projects</p>
            </div>
            <div className="bg-white border border-outline/30 rounded-2xl p-6 text-center">
              <div className="text-4xl font-bold text-primary mb-2">0</div>
              <p className="text-sm text-on-surface-variant">Design Concepts</p>
            </div>
            <div className="bg-white border border-outline/30 rounded-2xl p-6 text-center">
              <div className="text-4xl font-bold text-primary mb-2">0</div>
              <p className="text-sm text-on-surface-variant">Ready to Share</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
