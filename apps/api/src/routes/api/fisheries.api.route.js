import { Router } from "express";

import {
    getFisheryPoolList,
    addFisheryPool,
    getFisheryPoolDetail,
    editFisheryPool,
    getFisheryFeedList,
    addFisheryFeed,
    getFisheryFeedDetail,
    getFisheryPoolCycleList,
    addFisheryPoolCycle,
    getFisheryPoolCycleDetail,
    getFisheryPoolCycleExpenses,
    addFisheryPoolCycleExpense,
    editFisheryPoolCycleExpense,
    getFisheryPoolCycleHarvests,
    addFisheryPoolCycleHarvest,
    editFisheryPoolCycleHarvest,
    exportPoolCycleExpenseReportXLSX,
    exportPoolCycleHarvestReportXLSX,
} from '../../controllers/api/fisheryController.api.js';

import { requireAuth } from '../../middlewares/auth.js';

const router = Router();

router.get('/pool/list', requireAuth, getFisheryPoolList);

router.post('/pool/add', requireAuth, addFisheryPool);

router.put('/pool/edit/:id', requireAuth, editFisheryPool);

router.get('/pool/:id', requireAuth, getFisheryPoolDetail);

router.get('/feed/list', requireAuth, getFisheryFeedList);

router.post('/feed/add', requireAuth, addFisheryFeed);

router.get('/feed/:id', requireAuth, getFisheryFeedDetail);

router.get('/cycle/list', requireAuth, getFisheryPoolCycleList);

router.post('/cycle/add', requireAuth, addFisheryPoolCycle);

router.get('/cycle/:id', requireAuth, getFisheryPoolCycleDetail);

router.get('/cycle/expense/:id', requireAuth, getFisheryPoolCycleExpenses);

router.post('/cycle/expense/add', requireAuth, addFisheryPoolCycleExpense);

router.post('/cycle/expense/edit', requireAuth, editFisheryPoolCycleExpense);

router.get('/cycle/harvest/:id', requireAuth, getFisheryPoolCycleHarvests);

router.post('/cycle/harvest/add', requireAuth, addFisheryPoolCycleHarvest);

router.post('/cycle/harvest/edit', requireAuth, editFisheryPoolCycleHarvest);

router.get('/report/expense/:id', requireAuth, exportPoolCycleExpenseReportXLSX);

router.get('/report/harvest/:id', requireAuth, exportPoolCycleHarvestReportXLSX);

export default router;