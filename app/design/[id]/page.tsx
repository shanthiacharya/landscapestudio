import Link from 'next/link';
import { TreePine, ArrowRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { ExpertLandscapeDesign } from '@/lib/types';

interface DesignRow {
  id: string;
  design_name: string;
  design_data: ExpertLandscapeDesign;
  render_image_url: string | null;
  created_at: string;
}

async function getPublicDesign(id: string): Promise<DesignRow | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('designs')
    .select('id, design_name, design_data, render_image_url, created_at')
    .eq('id', id)
    .single();

  if (error || !data) return null;
  return data as DesignRow;
}

function NotAvailable() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-surface px-4 text-center space-y-4">
      <TreePine className="w-10 h-10 text-primary" />
      <h1 className="font-serif-display text-2xl font-bold text-on-surface">This design isn&apos;t available</h1>
      <p className="text-sm text-on-surface-variant max-w-sm">
        The link may be wrong, or the owner has made this design private.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-container transition-colors"
      >
        <span>Go to LandscapeAI</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}

export default async function PublicDesignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const row = await getPublicDesign(id);

  if (!row) return <NotAvailable />;

  const design = row.design_data;
  const cost = design.estimated_cost;

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-outline/15 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center">
              <TreePine className="w-4.5 h-4.5 text-surface-container-low" />
            </div>
            <span className="font-serif-display text-lg font-bold text-on-surface">
              Landscape<span className="text-primary">Studio</span>
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container transition-colors"
          >
            <span>Create your own</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-surface-container-low border border-outline/20 text-xs font-semibold text-secondary">
            Shared design brief
          </span>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-bold text-on-surface tracking-tight">
            {row.design_name}
          </h1>
        </div>

        {row.render_image_url && (
          <div className="rounded-2xl overflow-hidden border border-outline/20 bg-on-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={row.render_image_url} alt={row.design_name} className="w-full h-auto object-cover" />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-white border border-outline/20 space-y-1">
            <span className="text-xs text-on-surface-variant block font-semibold">Botanical Nursery Plants</span>
            <span className="text-2xl font-bold font-serif-display text-on-surface">
              ${cost?.plants.toLocaleString()}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-white border border-outline/20 space-y-1">
            <span className="text-xs text-on-surface-variant block font-semibold">Hardscape & Stone Materials</span>
            <span className="text-2xl font-bold font-serif-display text-on-surface">
              ${cost?.hardscape.toLocaleString()}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-surface-container-low border border-primary/30 space-y-1">
            <span className="text-xs text-secondary block font-semibold">Total Material Estimate</span>
            <span className="text-2xl font-bold font-serif-display text-primary">
              ${cost?.total_materials.toLocaleString()}
            </span>
            {/* Older saved designs predate budget fitting, so this is optional. */}
            {design.budget_fit?.target_budget != null && (
              <span
                className={`text-[11px] block font-mono font-bold ${
                  design.budget_fit.within_budget ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {design.budget_fit.within_budget
                  ? `Within a $${design.budget_fit.target_budget.toLocaleString()} budget`
                  : `$${(design.budget_fit.final_total - design.budget_fit.target_budget).toLocaleString()} over a $${design.budget_fit.target_budget.toLocaleString()} budget`}
              </span>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-outline/20 overflow-hidden">
          <div className="px-5 py-3 border-b border-outline/15">
            <h2 className="font-serif-display text-base font-bold text-on-surface">
              Botanical Species ({design.plants.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-on-surface">
              <thead className="bg-surface-container-low text-secondary uppercase font-mono text-[10px]">
                <tr>
                  <th className="p-2.5">Species</th>
                  <th className="p-2.5">Qty</th>
                  <th className="p-2.5">Water</th>
                  <th className="p-2.5 text-right">Unit Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline/15">
                {design.plants.map((p) => (
                  <tr key={p.id}>
                    <td className="p-2.5">
                      <span className="font-bold text-on-surface block">{p.common_name}</span>
                      <span className="italic text-on-surface-variant text-[10px]">{p.scientific_name}</span>
                    </td>
                    <td className="p-2.5 font-mono font-bold text-primary">{p.quantity}</td>
                    <td className="p-2.5 capitalize">{p.water_needs}</td>
                    <td className="p-2.5 font-mono text-right">${p.cost_per_unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-outline/20 p-5 space-y-3">
          <h2 className="font-serif-display text-base font-bold text-on-surface">Hardscape & Materials</h2>
          <ul className="space-y-2 text-xs text-on-surface-variant">
            {design.hardscape.map((h) => (
              <li key={h.id} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                <strong className="text-on-surface capitalize">{h.type}:</strong> {h.material}
              </li>
            ))}
          </ul>
        </div>

        {design.maintenance_notes && (
          <div className="bg-surface-container-low rounded-2xl border border-outline/20 p-5 space-y-2">
            <h2 className="font-serif-display text-base font-bold text-on-surface">Maintenance Notes</h2>
            <p className="text-xs text-on-surface-variant leading-relaxed">{design.maintenance_notes}</p>
          </div>
        )}

        <div className="text-center pt-4 pb-8">
          <p className="text-sm text-on-surface-variant mb-3">Want a design brief for your own yard?</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-container transition-colors"
          >
            <span>Create your own with LandscapeAI</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}
