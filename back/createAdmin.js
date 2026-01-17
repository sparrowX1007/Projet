import mongoose from "mongoose";
import User from "./models/User.js";

const MONGO_URI = "mongodb://127.0.0.1:27017/gestion_courrier";

async function createAdmin() {
  try {
    await mongoose.connect(MONGO_URI);

    const existing = await User.findOne({ role: "administrateur" });
    if (existing) {
      console.log("✔ Administrateur déjà existant");
      process.exit();
    }

    const admin = new User({
      email: "admin@nyhavana.mg",
      password: "admin123", // sera hashé automatiquement
      role: "administrateur"
    });

    await admin.save();
    console.log("Compte administrateur créé avec succès");
    process.exit();
  } catch (err) {
    console.error(" Erreur :", err);
    process.exit(1);
  }
}

createAdmin();
