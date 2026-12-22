/**
 * DEMO IoT Simulator — posts labelled simulated readings to /api/iot/readings.
 * Usage: node simulator.js <API_URL> <DEVICE_ID> <DEVICE_KEY>
 */
const [, , apiUrl, deviceId, deviceKey] = process.argv;

if (!apiUrl || !deviceId || !deviceKey) {
  console.error('Usage: node simulator.js <API_URL> <DEVICE_ID> <DEVICE_KEY>');
  process.exit(1);
}

const payload = {
  moisture: Number((35 + Math.random() * 20).toFixed(1)),
  temp: Number((26 + Math.random() * 6).toFixed(1)),
  humidity: Number((55 + Math.random() * 20).toFixed(1)),
  ph: Number((6.2 + Math.random() * 0.8).toFixed(2))
};

const res = await fetch(`${apiUrl.replace(/\/$/, '')}/api/iot/readings`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-device-id': deviceId,
    'x-device-key': deviceKey
  },
  body: JSON.stringify(payload)
});

console.log('DEMO simulator status:', res.status, 'payload:', payload);
