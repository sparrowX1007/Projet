// controllers/userController.js
import User from "../models/User.js";
import bcrypt from "bcryptjs";

export const updateEmail = async (req, res) => {
  try {
    const { newEmail } = req.body;
    const userId = req.user.userId;

    const existing = await User.findOne({ email: newEmail });
    if (existing) return res.status(400).json({ message: "Email déjà utilisé" });

    await User.findByIdAndUpdate(userId, { email: newEmail });
    return res.json({ message: "Email mis à jour avec succès" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updatePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "Utilisateur introuvable" });
    console.log("User from DB:", user);
    console.log("Old password input:", oldPassword);

    const match = await user.comparePassword(oldPassword);
    if (!match) return res.status(400).json({ message: "Ancien mot de passe incorrect" });

    user.password = newPassword; 
    await user.save();

    return res.json({ message: "Mot de passe mis à jour avec succès" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getUsers = async (req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
};


export const createUser = async (req, res) => {
  const { email, password, role } = req.body;

  const roleExist = await User.findOne({ role });
  if(roleExist){
    return res.status(400).json({
      message: 'Un compte avec le rôle existe déjà.'
    })
  }

  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ message: "nom déjà utilisé" });

  const user = new User({ email, password, role });
  await user.save();

  res.status(201).json({ message: "Utilisateur créé" });
};

export const updateUser = async (req, res) => {
  try {
    const { role, password } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    if (role) user.role = role;
    if (password && password.trim() !== "") {
      user.password = password; // 
    }

    await user.save();

    res.json({ message: "Utilisateur mis à jour avec succès" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



export const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;


    if (req.user.userId === userId) {
      return res.status(400).json({ message: "Impossible de supprimer votre propre compte" });
    }

    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    res.json({ message: "Utilisateur supprimé avec succès" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


