import { Router } from 'express';
import healthCheck from './health-check.js';
import aiRouter from './ai.js';
import { authMiddleware } from '../middleware/auth.js';
import { userRateLimit } from '../middleware/user-rate-limit.js';

const router = Router();

export default () => {
    router.get('/health', healthCheck);
    
    // AI routes with auth and rate limiting
    router.use('/ai', authMiddleware, userRateLimit, aiRouter);

    return router;
};