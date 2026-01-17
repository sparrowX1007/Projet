import CourrierD from "../models/courrierDepart.js";
import Notification from "../models/notification.js";
export const getCourriers = async (req, res) => {
  try {
    const courriers = await CourrierD.find();
    res.json(courriers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addCourrier = async (req, res) => {
  try {
    const courrier = new CourrierD(req.body);
    const saved = await courrier.save();
    
const notif = new Notification({
  type: "depart",           
  objet: courrier.objet,
  userRole: "directeur",
  referenceId: courrier._id
});
await notif.save();
const io = req.app.get("io");
    io.to("directeur").emit("nouveau_courrier", {
      _id: notif._id,
      type: "depart",
      objet: courrier.objet
    });
   
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
export const updateCourrier = async (req, res) => {
  try {
    const { numeroCR } = req.params;
    const updated = await CourrierD.findOneAndUpdate( {numeroCR} , 
      req.body,
      { new: true });
    if (!updated) return res.status(404).json({ message: "Courrier non trouvé" });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
export const EnvoyerCourrier = async (req, res) => {
  try {
    const { numeroCR } = req.params;

   
    const updated = await CourrierD.findOneAndUpdate(
      { numeroCR },
      { etatCourrier: "Envoyé", dateEnvoi: new Date()},
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Courrier non trouvé" });
    }

    

    res.json({ message: "Courrier enregistré dans les envoyés", courrier: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};