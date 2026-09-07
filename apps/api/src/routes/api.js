import { Router } from 'express';

import poolApiRoutes from './api/pools.api.route.js'
import userApiRoutes from './api/users.api.route.js'
import linkyApiRoutes from './api/linky.api.route.js'
import plantationApiRoutes from './api/plantation.api.route.js'
import fisheryApiRoutes from './api/fishery.api.route.js'
// import authApiRoutes from './api/auth.api.route.js'

const router = Router();

router.use('/pools', poolApiRoutes)
router.use('/users', userApiRoutes)
// router.use('/auth', authApiRoutes)
router.use('/linky', linkyApiRoutes)
router.use('/plantation', plantationApiRoutes)
router.use('/fishery', fisheryApiRoutes)

export default router;