import mongoose from "mongoose";

const courrierArriveSchema = new mongoose.Schema({
 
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
  
  serviceDestinataire: {
    type: String,
    required: true
  },
  etatDuCourrier: {
    type: String,
    enum: ["Non transmis", "transmis"],
    default: "Non transmis",
  },
  observations: {
    type: String,
    enum: ["En attente", "confirmé"],
    default: "En attente",
  },
  dateConfirmation: {       
    type: Date,
    
  },
  dateTransmission: {       
    type: Date,
  },
});

const Courrier = mongoose.model("Courrier_arrive", courrierArriveSchema);
export default Courrier;
