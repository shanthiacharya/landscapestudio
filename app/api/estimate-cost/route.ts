import { fitDesignToBudget } from '@/lib/budgetFit';
import { ExpertLandscapeDesign } from '@/lib/types';

// The pipeline's cost step: prices the design from the fixed rate table
// (lib/pricing.ts) and, when the homeowner set a ceiling, trims it until it
// fits (lib/budgetFit.ts). Pure and idempotent — re-running it on an
// already-fitted design recomputes the same numbers and changes nothing.
export async function POST(req: Request) {
  try {
    const { design, budget } = (await req.json().catch(() => ({}))) as {
      design?: ExpertLandscapeDesign;
      budget?: number | null;
    };
    if (!design) {
      return Response.json({ error: 'Missing design' }, { status: 400 });
    }

    const budgetCap = typeof budget === 'number' && budget > 0 ? budget : null;
    const { design: fitted, budgetFit } = fitDesignToBudget(design, budgetCap);
    return Response.json({ design: fitted, budgetFit });
  } catch (err) {
    console.error('Error estimating cost:', err);
    return Response.json({ error: 'Failed to estimate cost' }, { status: 500 });
  }
}
