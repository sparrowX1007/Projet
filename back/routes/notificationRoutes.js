// routes/notificationRoutes.js
import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { getNotifications, markAsRead } from "../controllers/notificationController.js";

const router = express.Router();


router.get("/:role", authMiddleware, getNotifications);

router.put("/:id/read", authMiddleware, markAsRead);

export default router;
