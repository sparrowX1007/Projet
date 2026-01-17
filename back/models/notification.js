
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  type: { type: String, enum: ["arrive", "depart"], required: true },
  objet: { type: String, required: true },
  userRole: { type: String, enum: ["directeur", "secretaire"], required: true },
  lu: { type: Boolean, default: false },
  date: { type: Date, default: Date.now },
  referenceId: { type: mongoose.Schema.Types.ObjectId } 
});

const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;
