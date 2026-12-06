// POST /api/blocked — records each reason the form stopped a visitor. Never blocks the visitor.
export async function onRequestPost({ request, env }) {
  try {
    const { reasons = [], page = '' } = await request.json();
    const country = request.headers.get('cf-ipcountry') || null;
    const now = new Date().toISOString();
    if (env.DB) {
      for (const reason of reasons.slice(0, 10)) {
        await env.DB.prepare('INSERT INTO form_block (reason, page, country, created_at) VALUES (?, ?, ?, ?)')
          .bind(String(reason).slice(0, 60), String(page).slice(0, 100), country, now).run();
      }
    }
  } catch {}
  return new Response(null, { status: 204 });
}
