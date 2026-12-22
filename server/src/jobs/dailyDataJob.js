import AuditLog from '../models/AuditLog.js';

export async function runDailyDataJob({ fetcher } = {}) {
  const startedAt = new Date();
  let status = 'success';
  let summary = { fetched: 0, inserted: 0, rejected: 0 };

  try {
    if (typeof fetcher === 'function') {
      summary = await fetcher();
    }
  } catch (err) {
    status = 'failed';
    summary.error = err.message;
  }

  const finishedAt = new Date();
  const logEntry = {
    startedAt: startedAt.toISOString(),
    finishedAt: finishedAt.toISOString(),
    status,
    ...summary
  };

  await AuditLog.create({
    action: 'DAILY_DATA_JOB',
    target: JSON.stringify(logEntry),
    at: finishedAt
  });

  return logEntry;
}
