import express from "express";
import { getCourriers, addCourrier, updateCourrier, EnvoyerCourrier } from "../controllers/courrierDepartController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
const router = express.Router();

router.get("/", authMiddleware, getCourriers);


router.post("/", authMiddleware, addCourrier);
router.put("/numero/:numeroCR",authMiddleware, updateCourrier); 
router.put("/envoyer/:numeroCR", authMiddleware, EnvoyerCourrier);
export default router;
