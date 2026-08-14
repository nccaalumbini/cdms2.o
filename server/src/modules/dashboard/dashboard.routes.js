import { Router } from 'express';
import { dashboardController } from './dashboard.controller.js';
import { asyncHandler } from '../../middleware/error-handler.js';

// Mounted at /api/v1/dashboard
export const dashboardRouter = Router();
dashboardRouter.get('/overview', asyncHandler(dashboardController.overview));
dashboardRouter.get('/geography', asyncHandler(dashboardController.geography));
dashboardRouter.get('/ncc', asyncHandler(dashboardController.ncc));
dashboardRouter.get('/demographics', asyncHandler(dashboardController.demographics));
