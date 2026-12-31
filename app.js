import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';
import cookieParser from 'cookie-parser';
import cors from "cors";


const App = express();

const allowedOrigin = ["http://localhost:4000", "https://darklibrary-aryl.onrender.com"];


App.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigin.includes(origin)) {
            callback(null, true);
        }
    },
    credentials: true
}));

App.use(express.json({ limit: "20kb" }));

App.use(express.urlencoded({ extended: true }));

App.use(cookieParser());


const _fileName = fileURLToPath(import.meta.url);
const __dirname = path.dirname(_fileName);

App.use(express.static("public"));

App.get('/', (req, res) => {
    res.status(200).sendFile(__dirname, "public", "index.html");
});

App.use((err, req, res, next) => {
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal Server Error",
        errors: err.errors || []
    });
});

// routes import
import userRoutes from './src/routers/user.routers.js';
import libraryRoutes from "./src/routers/library.router.js";
import { bookSeat } from './src/controllers/bookController.js';

//  routes Decelration
App.use("/api/v1/user", userRoutes);
App.use("/dark/library", libraryRoutes);
App.use("dark/book",bookSeat);


App.use((err, req, res, next) => {
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal Server Error",
        errors: err.errors || []
    });
});

export default App