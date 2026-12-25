import { Router } from "express";
import {
  createDoseLog,
  generateDoseSchedule,
  getDoseLogs,
  markDoseTaken,
} from "../controllers/dose.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate);

router.post("/generate", generateDoseSchedule);
router.post("/", createDoseLog);
router.get("/", getDoseLogs);
router.patch("/:id/taken", markDoseTaken);

export default router;
