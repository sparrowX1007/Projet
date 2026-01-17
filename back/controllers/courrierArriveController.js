import Courrier from "../models/courrierArrive.js";
import Notification from "../models/notification.js";
export const getCourriers = async (req, res) => {
  try {
    const courriers = await Courrier.find();
    res.json(courriers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addCourrier = async (req, res) => {
  try {
    const courrier = new Courrier(req.body);
    const saved = await courrier.save();
        // Emission socket
    
   
/// Après avoir sauvegardé le courrier
const notif = new Notification({
  type: "arrive",           // ou "depart"
  objet: courrier.objet,
  userRole: "directeur",
  referenceId: courrier._id
});
await notif.save();

 const io = req.app.get("io"); // récupère l'instance Socket.IO
    io.to("directeur").emit("nouveau_courrier", {
      _id: notif._id,
      type: "arrive",
      objet: courrier.objet
    });

    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
// controllers/courrierArrive.js
export const updateCourrier = async (req, res) => {
  try {
    const { numeroCR } = req.params;
    const updated = await Courrier.findOneAndUpdate( {numeroCR} , // recherche par numeroCR
      req.body,
      { new: true });
    if (!updated) return res.status(404).json({ message: "Courrier non trouvé" });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
export const confirmerCourrier = async (req, res) => {
  try {
    const { numeroCR } = req.params;

    // Cherche le courrier par numeroCR et met à jour l'observation
    const updated = await Courrier.findOneAndUpdate(
      { numeroCR },
      { observations: "confirmé", dateConfirmation: new Date() },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Courrier non trouvé" });
    }


    res.json({ message: "Courrier confirmé avec succès", courrier: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const TransmettreCourrier = async (req, res) => {
  try {
    const { numeroCR } = req.params;

    // Cherche le courrier par numeroCR 
    const updated = await Courrier.findOneAndUpdate(
      { numeroCR },
      { etatDuCourrier: "transmis", dateTransmission: new Date()},
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Courrier non trouvé" });
    }

  

    res.json({ message: "Courrier enregistré dans les transmis avec succès", courrier: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
