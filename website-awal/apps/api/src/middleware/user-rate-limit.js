import rateLimit from 'express-rate-limit';
import { ipKeyGenerator } from 'express-rate-limit';

// Per-user rate limiter: 10 requests per hour per user
export const userRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  keyGenerator: (req) => {
    // Use user ID if available, otherwise use ipKeyGenerator for proper IPv4/IPv6 handling
    if (req.user?.id) {
      return req.user.id;
    }
    return ipKeyGenerator(req);
  },
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many chat requests. Please try again later.' },
  validate: { trustProxy: false },
});