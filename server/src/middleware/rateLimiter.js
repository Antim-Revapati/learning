const requestCounts = {};

const rateLimiter = (maxRequests = 10, windowMs = 60000) => {
  return (req, res, next) => {
    const key = req.ip || req.connection.remoteAddress;
    const now = Date.now();

    if (!requestCounts[key]) {
      requestCounts[key] = { count: 1, resetAt: now + windowMs };
      return next();
    }

    if (now > requestCounts[key].resetAt) {
      requestCounts[key] = { count: 1, resetAt: now + windowMs };
      return next();
    }

    requestCounts[key].count++;

    if (requestCounts[key].count > maxRequests) {
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }

    next();
  };
};

module.exports = rateLimiter;
