import { Router } from "express";
import candidateRoute from './candidate.route.ts'
import candidateAuthRoute from './candidateAuth.route.ts'
import candidateInfoRoute from './candidateInfo.route.ts'
import candidateStageRoute from './candidateStage.route.ts'
import candidateFieldConfigRoute from './candidateFieldConfig.route.ts'
import { isAuthenticated } from "../middlewares/auth.middleware.ts";

const router = Router();

router.use('/candidate-auth', candidateAuthRoute)
router.use('/candidate', isAuthenticated, candidateRoute)
router.use('/candidate-info', isAuthenticated, candidateInfoRoute)
router.use('/candidate-stage', isAuthenticated, candidateStageRoute)
router.use('/candidate-field-config', isAuthenticated, candidateFieldConfigRoute)

export default router