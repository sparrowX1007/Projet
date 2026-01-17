import mongoose from "mongoose";

const courrierDepartSchema = new mongoose.Schema({
 
  numeroCR: {
    type: String,
    required: true,
    unique: true,
  },
  date: {
    type: Date,
    required: true,
  },
  objet: {
    type: String,
    required: true,
  },
  expediteur: {
    type: String,
    required: true
  },
  
  Destinataire: {
    type: String,
    required: true
  },
  etatCourrier: {
    type: String,
    enum: ["Non Envoyé", "Envoyé"],
    default: "Non Envoyé",
  },
  dateEnvoi: {       
    type: Date,
  },
  
});

const CourrierD = mongoose.model("Courrier_depart", courrierDepartSchema);
export default CourrierD;
