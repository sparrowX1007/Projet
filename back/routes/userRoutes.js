import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";
import {
  updateEmail,
  updatePassword,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/userController.js";

const router = express.Router();


router.put("/update-email", authMiddleware, updateEmail);
router.put("/update-password", authMiddleware, updatePassword);


router.get("/", authMiddleware, authorizeRoles("administrateur"), getUsers);
router.post("/", authMiddleware, authorizeRoles("administrateur"), createUser);
router.put("/:id", authMiddleware, authorizeRoles("administrateur"), updateUser);
router.delete("/:id", authMiddleware, authorizeRoles("administrateur"), deleteUser);

export default router;
