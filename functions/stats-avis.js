import {usageReport} from '../analytics/usage.js';
// The dashboard secret is independent of Cloudflare account credentials.
export async function onRequest({request, env}) {
  const reply = (status, data = {}) => Response.json(data, {
    status, headers: {'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff'}
  });
  if (request.method !== 'POST') return reply(405);
  if (request.headers.get('Origin') !== new URL(request.url).origin) return reply(403);
  if (!env.AVIS?.list) return reply(503, {code:'storage'});
  // A random 256-bit preview code is valid only on the dedicated branch alias.
  const preview = !env.AVIS_SECRET && new URL(request.url).origin === 'https://preprod-v200.parklibre-5rj.pages.dev'
    && /^[a-f0-9]{64}$/.test(env.AVIS_PREVIEW_SHA256 || '');
  if (!env.AVIS_SECRET && !preview) return reply(503, {code:'missing'});
  if (!preview && env.AVIS_SECRET.trim().length < 20) return reply(503, {code:'invalid'});
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ') || auth.length > 1024) return reply(401);
  const hash = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const expected = preview
    ? Uint8Array.from(env.AVIS_PREVIEW_SHA256.match(/../g), pair=>parseInt(pair,16))
    : await hash(env.AVIS_SECRET.trim());
  const actual = await hash(auth.slice(7));
  let diff = 0;
  for (let i=0; i<expected.length; i++) diff |= expected[i] ^ actual[i];
  if (diff) return reply(401);

  const counts = {oui:0, partiel:0, non:0};
  const now = Date.now();
  const days = Array.from({length:30}, (_,i) => ({
    date:new Date(now-(29-i)*86400000).toISOString().slice(0,10),
    oui:0, partiel:0, non:0
  }));
  const byDate = new Map(days.map(day=>[day.date,day]));
  let cursor;
  try {
    for (let page=0; page<100; page++) {
      const result = await env.AVIS.list({prefix:'avis:', limit:1000, cursor});
      for (const {name} of result.keys) {
        const match = /^avis:(oui|partiel|non):(\d{4}-\d{2}-\d{2}):[a-f0-9-]{36}$/.exec(name);
        if (!match) continue;
        const day = byDate.get(match[2]);
        if (!day) continue;
        day[match[1]]++;
        counts[match[1]]++;
      }
      if (result.list_complete) {
        const usage=await usageReport(env,new URL(request.url).origin,days);
        return reply(200, {...counts, days, usage});
      }
      if (!result.cursor || cursor === result.cursor) break;
      cursor = result.cursor;
    }
  } catch { /* Never return partial counts or KV details. */ }
  return reply(502);
}
