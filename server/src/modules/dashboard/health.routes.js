import { Router } from 'express';
import { pool } from '../../config/database.js';
import { sendSuccess } from '../../utils/response.js';
import { asyncHandler } from '../../middleware/error-handler.js';

export const healthRouter = Router();

healthRouter.get(
  '/health',
  asyncHandler(async (req, res) => {
    await pool.query('SELECT 1');
    sendSuccess(res, { status: 'ok', timestamp: new Date().toISOString() });
  })
);
