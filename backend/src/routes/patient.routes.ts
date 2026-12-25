import { Router } from "express";
import {
  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient,
  createPatientInvite,
  acceptPatientInvite,
} from "../controllers/patient.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

// All patient routes require authentication
router.use(authenticate);

router.post("/", createPatient);
router.post("/accept-invite", acceptPatientInvite);
router.post("/:id/invite", createPatientInvite);
router.get("/", getPatients);
router.get("/:id", getPatientById);
router.put("/:id", updatePatient);
router.delete("/:id", deletePatient);

export default router;
