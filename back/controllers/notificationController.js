// controllers/notificationController.js
import Notification from "../models/notification.js";

export const getNotifications = async (req, res) => {
  try {
    const { role } = req.params;
    const notifications = await Notification.find({ userRole: role, lu: false }).sort({ date: -1 });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Notification.findByIdAndUpdate(id, { lu: true }, { new: true });
    if (!updated) return res.status(404).json({ message: "Notification non trouvée" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
