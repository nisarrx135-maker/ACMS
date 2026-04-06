import express from 'express';
import {
  createRule,
  getRules,
  updateRule,
  deleteRule
} from '../controllers/complianceRuleController.js';
import {
  runComplianceCheck,
  getComplianceStatus,
  getDepartmentCompliance,
  getComplianceStatistics
} from '../controllers/complianceController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Compliance Rules
router.route('/rules')
  .post(protect, authorize('admin'), createRule)
  .get(protect, getRules);

router.route('/rules/:id')
  .put(protect, authorize('admin'), updateRule)
  .delete(protect, authorize('admin'), deleteRule);

// Compliance Checking
router.post('/check', protect, runComplianceCheck);
router.get('/status', protect, getComplianceStatus);
router.get('/department/:departmentId', protect, authorize('hod', 'admin'), getDepartmentCompliance);
router.get('/statistics', protect, authorize('admin'), getComplianceStatistics);

export default router;
