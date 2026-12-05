export function errorMiddleware(err, req, res, next) {
  console.error(err);
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ message: 'File is too large. Maximum size is 10 MB.' });
  }
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Something went wrong' });
}
