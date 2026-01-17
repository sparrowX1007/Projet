// back/middlewares/authMiddleware.js
import jwt from "jsonwebtoken";

/**
 * Middleware pour vérifier le token JWT et récupérer l'utilisateur
 */
export const authMiddleware = (req, res, next) => {
  try {
    // Récupère le token depuis le header Authorization: "Bearer <token>"
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Token manquant" });

    const token = authHeader.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Token manquant" });

    // Vérifie le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // info de l'utilisateur disponible dans req.user
    next();
  } catch (err) {
    console.error("Erreur authMiddleware:", err.message);
    return res.status(401).json({ message: "Token invalide" });
  }
};


