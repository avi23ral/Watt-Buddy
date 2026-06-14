import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import meRouter from "./me";
import onboardingRouter from "./onboarding";
import ladderRouter from "./ladder";
import gatesRouter from "./gates";
import simulationRouter from "./simulation";
import valueFlowRouter from "./valueFlow";
import pointsRouter from "./points";
import recommendationsRouter from "./recommendations";
import referralsRouter from "./referrals";
import partnersRouter from "./partners";
import brainRouter from "./brain";
import devRouter from "./dev";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(meRouter);
router.use(onboardingRouter);
router.use(ladderRouter);
router.use(gatesRouter);
router.use(simulationRouter);
router.use(valueFlowRouter);
router.use(pointsRouter);
router.use(recommendationsRouter);
router.use(referralsRouter);
router.use(partnersRouter);
router.use(brainRouter);

// Demo persona tooling (/dev/*) mints sessions without OIDC, so it must never be
// reachable on the published app. It is mounted only outside production, unless
// explicitly opted in for a hosted demo via ENABLE_DEMO_PERSONAS=true.
if (process.env.NODE_ENV !== "production" || process.env.ENABLE_DEMO_PERSONAS === "true") {
  router.use(devRouter);
}

export default router;
