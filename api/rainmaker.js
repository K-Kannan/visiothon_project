const RAINMAKER_BASE_URL = 'https://api.rainmaker.espressif.com';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization'
};

async function forwardToRainMaker(payload) {
  const { path, method = 'GET', headers = {}, body } = payload || {};

  if (!path || typeof path !== 'string' || !path.startsWith('/v1/')) {
    return {
      status: 400,
      data: { status: 'failure', description: 'Invalid RainMaker API path. Must start with /v1/.' }
    };
  }

  const upperMethod = String(method).toUpperCase();
  const forwardHeaders = {
    'Content-Type': 'application/json'
  };

  if (headers && typeof headers === 'object') {
    const authHeader = headers.Authorization || headers.authorization;
    if (authHeader) {
      forwardHeaders.Authorization = authHeader;
    }
  }

  const fetchOptions = {
    method: upperMethod,
    headers: forwardHeaders
  };

  if (body !== undefined && upperMethod !== 'GET' && upperMethod !== 'HEAD') {
    fetchOptions.body = typeof body === 'string' ? body : JSON.stringify(body);
  }

  const upstreamRes = await fetch(`${RAINMAKER_BASE_URL}${path}`, fetchOptions);
  const rawText = await upstreamRes.text();

  let parsed;
  try {
    parsed = rawText ? JSON.parse(rawText) : {};
  } catch {
    parsed = { raw: rawText };
  }

  return {
    status: upstreamRes.status,
    data: parsed
  };
}

/**
 * Zero-dependency CORS-safe proxy for ESP RainMaker REST API.
 * Compatible with both Vercel Serverless Functions (req, res) and Netlify Functions (event).
 */
export default async function handler(req, res) {
  // Vercel Serverless Function signature: (req, res)
  if (res && typeof res.status === 'function') {
    Object.entries(CORS_HEADERS).forEach(([k, v]) => res.setHeader(k, v));

    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ status: 'failure', description: 'Method not allowed. Use POST.' });
    }

    try {
      const payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const result = await forwardToRainMaker(payload);
      return res.status(result.status).json(result.data);
    } catch (err) {
      return res.status(502).json({
        status: 'failure',
        description: err?.message || 'Failed to reach ESP RainMaker cloud.'
      });
    }
  }

  // Netlify Function signature: handler(event)
  const event = req;
  if (event?.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS_HEADERS, body: '' };
  }

  if (event?.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'failure', description: 'Method not allowed. Use POST.' })
    };
  }

  try {
    const payload = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
    const result = await forwardToRainMaker(payload);
    return {
      statusCode: result.status,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      body: JSON.stringify(result.data)
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'failure',
        description: err?.message || 'Failed to reach ESP RainMaker cloud.'
      })
    };
  }
}
