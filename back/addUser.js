// addUsersReset.js
import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js"; // Chemin vers ton modèle User

dotenv.config();

// Connexion à MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connecté"))
  .catch((err) => console.error("Erreur MongoDB:", err));

const resetUsers = async () => {
  try {
    // Supprimer tous les utilisateurs existants
    await User.deleteMany({});
    console.log("Anciens utilisateurs supprimés ✅");

    // Nouveaux utilisateurs en clair (hash fait automatiquement par pre("save"))
    const users = [
      {
        name: "Directeur NY Havana",
        email: "directeur@nyhavana.mg",
        password: "Directeur123",
        role: "directeur",
      },
      {
        name: "Secrétaire NY Havana",
        email: "secretaire@nyhavana.mg",
        password: "Secretaire123",
        role: "secretaire",
      },
    ];

    for (let user of users) {
      await User.create(user);
    }

    console.log("Utilisateurs recréés ✅");
    process.exit();
  } catch (err) {
    console.error("Erreur lors de la création des utilisateurs:", err);
    process.exit(1);
  }
};

resetUsers();
