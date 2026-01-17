import express from "express";
import dotenv from "dotenv";
import { Server } from "socket.io";
import http from "http";
import cors from "cors";
import connectDB from "./config/db.js";

// Routes
import authRoutes from "./routes/auth.js";
import courrierArriveRoutes from "./routes/courrierArriveRoute.js";
import courrierDepartRoutes from "./routes/courrierDepartRoute.js";
import routeStats from "./routes/routeStats.js";
import userRoutes from "./routes/userRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
//import userRoutes from "./routes/userRoutes.js"


dotenv.config();
const app = express();

// Connexion MongoDB
connectDB();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/login", authRoutes);
app.use("/api/courriersArrive", courrierArriveRoutes);
app.use("/api/courriersDepart", courrierDepartRoutes);
app.use("/api", routeStats);
app.use("/api/users", userRoutes);
app.use("/api/notifications", notificationRoutes);
//app.use("api/user", userRoutes);

// Créer le serveur HTTP
const server = http.createServer(app);

// Socket.IO
const io = new Server(server, {
  cors: { origin: "*" }
});

io.on("connection", (socket) => {
  console.log("Socket connecté:", socket.id);

  socket.on("joinRole", (role) => {
    socket.join(role);
    console.log(`Socket ${socket.id} rejoint la room ${role}`);
  });
});

// Rendre `io` accessible depuis tes routes
app.set("io", io);

// Lancement serveur (⚠️ utiliser `server.listen` !)
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Serveur lancé sur le port ${PORT}`));
