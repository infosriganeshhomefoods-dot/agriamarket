const express = require('express');
const { callMl } = require('../services/mlClient');

const router = express.Router();

router.get('/ai/models', async (_req, res, next) => {
  try {
    const data = await callMl('/agents/models');
    return res.json(data);
  } catch (err) {
    return next(err);
  }
});

router.post('/ai/run', async (req, res, next) => {
  try {
    const data = await callMl('/agents/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
    });
    return res.json(data);
  } catch (err) {
    return next(err);
  }
});

router.post('/ai/chat', async (req, res, next) => {
  try {
    const data = await callMl('/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
    });
    return res.json(data);
  } catch (err) {
    return next(err);
  }
});

router.post('/ai/ds-analyze', async (req, res, next) => {
  try {
    const data = await callMl('/ds/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
    });
    return res.json(data);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
