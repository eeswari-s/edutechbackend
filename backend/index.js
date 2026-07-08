import "./config/env.js";

import express from "express";
import cors from "cors";

import connectDB from "./config/db.js";

// import authRoutes from "./routes/authRoutes.js";
// import programRoutes from "./routes/programRoutes.js";
// import uploadRoutes from "./routes/uploadRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";

const app = express();

// Connect Database
await connectDB();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Default Route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Bharti EduTech Backend API",
  });
});

// Routes
// app.use("/api/auth", authRoutes);
// app.use("/api/admin/programs", programRoutes);
// app.use("/api/upload", uploadRoutes);
// app.use("/api/programs", programRoutes);
app.use("/api/contact", contactRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route Not Found",
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server is running on Port ${PORT}`);
});