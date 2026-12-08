/**
 * Global request logger middleware.
 * Logs [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms] on response finish.
 */
function requestLogger(req, res, next) {
  const startTime = Date.now();

  res.on('finish', () => {
    const durationMs = Date.now() - startTime;
    console.log(
      `[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${durationMs}ms]`
    );
  });

  next();
}

module.exports = requestLogger;
