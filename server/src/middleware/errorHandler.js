export function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = err.message || "Internal Server Error";

  console.error(`[Error] ${req.method} ${req.url}:`, {
    message,
    stack: process.env.NODE_ENV === "production" ? "🥞" : err.stack,
  });

  res.status(status).json({
    error: message,
    status,
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
}
