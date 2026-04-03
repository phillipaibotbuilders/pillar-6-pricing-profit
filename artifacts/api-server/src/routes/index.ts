import { Router, type IRouter } from "express";
import healthRouter from "./health";
import quotesRouter from "./quotes";
import pricingRulesRouter from "./pricing_rules";

const router: IRouter = Router();

router.use(healthRouter);
router.use(quotesRouter);
router.use(pricingRulesRouter);

export default router;
