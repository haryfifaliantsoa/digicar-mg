import express from "express";
import cors from 'cors';
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.js";
import vehiculeRoutes from './routes/vehicule.js';
import validateurRoutes from './routes/validateur.js';
import notificationsRoutes from './routes/notifications.js';

dotenv.config();

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth",authRoutes);

app.use("/api/vehicules", vehiculeRoutes);

app.use("/api/validateur", validateurRoutes);

app.use("/api/notifications", notificationsRoutes);

// Augmentez la limite de taille des requêtes
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () =>{
    console.log(`Server is running on port ${PORT}`);
})