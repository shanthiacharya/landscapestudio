import { createClient } from '@/lib/supabase/server';

export async function GET(req: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return Response.json({ error: 'Persistence is not configured yet.' }, { status: 503 });
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  const projectId = new URL(req.url).searchParams.get('project_id');

  let query = supabase
    .from('designs')
    .select('*')
    .order('created_at', { ascending: false });

  if (projectId) {
    query = query.eq('project_id', projectId);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Failed to list designs:', error);
    return Response.json({ error: 'Failed to load saved designs.' }, { status: 500 });
  }

  return Response.json({ designs: data });
}

export async function POST(req: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return Response.json({ error: 'Persistence is not configured yet.' }, { status: 503 });
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.design_name || !body?.design_data) {
    return Response.json({ error: 'design_name and design_data are required.' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('designs')
    .insert({
      user_id: user.id,
      design_name: body.design_name,
      design_data: body.design_data,
      input_params: body.input_params ?? null,
      render_image_url: body.render_image_url ?? null,
      project_id: body.project_id ?? null,
    })
    .select()
    .single();

  if (error) {
    console.error('Failed to save design:', error);
    return Response.json({ error: 'Failed to save design.' }, { status: 500 });
  }

  return Response.json({ design: data }, { status: 201 });
}
