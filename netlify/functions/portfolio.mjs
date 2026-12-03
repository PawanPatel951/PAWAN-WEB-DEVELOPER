export async function handler(event) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
  const fail = (statusCode, error) => ({ statusCode, headers, body: JSON.stringify({ success: false, error }) });
  if (event.httpMethod !== 'GET') return fail(405, 'Read only');
  const url = process.env.GAS_PUBLIC_URL;
  if (!url || !/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url)) return fail(503, 'CMS not configured');
  try {
    const response = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(12000) });
    if (!response.ok) return fail(502, 'CMS unavailable');
    const json = await response.json();
    if (!json.success || !json.data) return fail(502, 'CMS unavailable');
    return { statusCode: 200, headers, body: JSON.stringify(json) };
  } catch { return fail(502, 'CMS unavailable'); }
}
