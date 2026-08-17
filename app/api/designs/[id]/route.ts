import { createClient } from '@/lib/supabase/server';

export async function PATCH(
  req: Request,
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

  const body = await req.json().catch(() => null);
  if (typeof body?.is_public !== 'boolean') {
    return Response.json({ error: 'is_public (boolean) is required.' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('designs')
    .update({ is_public: body.is_public })
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    console.error('Failed to update design:', error);
    return Response.json({ error: 'Failed to update design.' }, { status: 500 });
  }

  return Response.json({ design: data });
}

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
