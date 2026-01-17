import express from "express";
import { getCourriers, addCourrier, updateCourrier, confirmerCourrier,TransmettreCourrier } from "../controllers/courrierArriveController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
const router = express.Router();

router.get("/", authMiddleware, getCourriers);


router.post("/", authMiddleware, addCourrier);
router.put("/numero/:numeroCR",authMiddleware, updateCourrier); 
router.put("/confirm/:numeroCR", authMiddleware, confirmerCourrier);
router.put("/transmis/:numeroCR", authMiddleware, TransmettreCourrier);
export default router;
