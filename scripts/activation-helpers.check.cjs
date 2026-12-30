const { LicenseService } = require('../dist/index.js');
const calls = [];
const service = new LicenseService({
  post: async (path, body) => {
    calls.push({ path, body });
    return { ok: true };
  },
});
(async () => {
  await service.activate('KEY-1', ' device-1 ', ' Laptop ');
  await service.activate('KEY-1');
  await service.deactivate('KEY-1', 'lca_token', 'device-1');
  await service.deactivate('KEY-1', 'lca_token');
  let threw = false;
  try { await service.deactivate('KEY-1', ' '); } catch { threw = true; }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (!same(calls[0], { path: '/licenses/activate', body: { key: 'KEY-1', hwuid: 'device-1', label: 'Laptop' } })) throw new Error('activate body');
  if (calls[1].path !== '/licenses/activate' || !/^[0-9a-f]{64}$/.test(calls[1].body.hwuid)) throw new Error('default hwuid');
  if (!same(calls[2], { path: '/licenses/deactivate', body: { key: 'KEY-1', activationToken: 'lca_token', hwuid: 'device-1' } })) throw new Error('deactivate body');
  if (!same(calls[3], { path: '/licenses/deactivate', body: { key: 'KEY-1', activationToken: 'lca_token' } })) throw new Error('deactivate without hwuid');
  if (!threw || calls.length !== 4) throw new Error('empty token');
  console.log('activation helpers ok');
})().catch((e) => { console.error(e); process.exit(1); });
