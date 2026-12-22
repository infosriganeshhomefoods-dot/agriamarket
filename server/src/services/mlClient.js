const env = require('../config/env');

async function callMl(path, options = {}) {
  const url = `${env.mlServiceUrl}${path}`;
  const headers = {
    'x-api-key': env.mlApiKey,
    ...(options.headers || {}),
  };
  let res;
  try {
    res = await fetch(url, { ...options, headers });
  } catch {
    const err = new Error('ML service is temporarily unavailable');
    err.status = 503;
    throw err;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.detail || 'ML service error');
    err.status = res.status;
    throw err;
  }
  return data;
}

module.exports = { callMl };
