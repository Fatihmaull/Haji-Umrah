import logger from '../utils/logger.js';

// Mock auth middleware - in production, verify JWT or session
export const authMiddleware = (req, res, next) => {
  // For testing, accept userId from header or body
  const userId = req.headers['x-user-id'] || req.body?.userId;
  
  if (!userId) {
    logger.warn('Missing userId in request');
    return res.status(401).json({ error: 'Unauthorized: userId required' });
  }
  
  req.user = { id: userId };
  next();
};