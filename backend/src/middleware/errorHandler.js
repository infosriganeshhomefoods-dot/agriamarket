function errorHandler(err, _req, res, _next) {
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ message: 'File exceeds maximum allowed size' });
  }
  const status = err.status || 500;
  const message = status < 500 ? err.message : 'Internal server error';
  return res.status(status).json({ message });
}

module.exports = { errorHandler };
