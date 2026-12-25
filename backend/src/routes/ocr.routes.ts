import { Router } from "express";
import { scanPrescription } from "../controllers/ocr.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate);

router.post("/scan", scanPrescription);

export default router;
