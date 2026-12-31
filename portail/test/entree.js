// Pour les essais : un faux Shelly, rien ne part sur Internet.
import app, { Portail } from '../src/index.js';
const m = globalThis.__m = { mode: 'ok', appels: [], on: true };
globalThis.fetch = async (u, o) => {
  const corps = JSON.parse(o.body); m.appels.push({ u: String(u), corps, t: Date.now() });
  if (m.mode === 'lent') await new Promise((f, r) => o.signal.addEventListener('abort', () => r(new Error('abort'))));
  if (m.mode === 'cle') return new Response('{}', { status: 401 });
  if (u.includes('/set/switch')) return m.mode === 'hors' ? new Response('{"error":"DEVICE_OFFLINE"}', { status: 400 }) : new Response('', { status: 200 });
  return Response.json([{ id: corps.ids[0], online: m.mode === 'hors' ? 0 : 1, settings: { 'switch:0': { auto_off: m.auto !== false, auto_off_delay: 1, initial_state: 'off' } } }]);
};
export { Portail };
export default { async fetch(r, e, c) { if (new URL(r.url).pathname === '/api/__m') { Object.assign(m, await r.json()); const a = m.appels; m.appels = []; return Response.json(a); } return app.fetch(r, e, c); } };
