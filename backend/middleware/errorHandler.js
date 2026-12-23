export function errorHandler(err, req, res, _next) {
  const status = err.statusCode || 500;
  const message =
    status >= 500
      ? "An unexpected server error occurred"
      : err.message || "Request failed";

  res.status(status).json({
    success: false,
    message,
  });
}
