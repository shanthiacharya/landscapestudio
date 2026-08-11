import { defaultMarketingCopy } from '@/lib/marketingData';

export async function GET() {
  return Response.json(defaultMarketingCopy);
}
