import { createClient } from '@/lib/supabase/server';

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  if (!supabase) {
    return Response.json({ error: 'Persistence is not configured yet.' }, { status: 503 });
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  const { error } = await supabase.from('designs').delete().eq('id', id);

  if (error) {
    console.error('Failed to delete design:', error);
    return Response.json({ error: 'Failed to delete design.' }, { status: 500 });
  }

  return Response.json({ success: true });
}
