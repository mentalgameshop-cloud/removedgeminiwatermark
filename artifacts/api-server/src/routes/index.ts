import { Router, type IRouter } from "express";
import healthRouter from "./health";
import watermarkRouter from "./watermark";

const router: IRouter = Router();

router.use(healthRouter);
router.use(watermarkRouter);

export default router;
