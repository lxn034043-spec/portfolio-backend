const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const createError = require("http-errors");

require("dotenv").config({ path: [".env", "./config/.env"] });

const connectToMongoDB = require("./config/db");
const User = require("./models/user");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
const serviceRoutes = require("./routes/serviceRoutes");
app.use("/api/services", serviceRoutes);
const projectRoutes = require("./routes/projectRoutes");
app.use("/api/projects", projectRoutes);
const referenceRoutes = require("./routes/referenceRoutes");
app.use("/api/references", referenceRoutes);
const userRoutes = require("./routes/userRoutes");
app.use("/api/users", userRoutes);
// Test endpoint
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Portfolio backend is running."
  });
});

// Handle unknown endpoints
app.use((req, res, next) => {
  next(createError(404, "Endpoint not found."));
});

// Global error handler: keep this last
app.use((err, req, res, next) => {
  res.status(err.status || (err.name === "CastError" ? 400 : 500)).json({
    success: false,
    message: err.status ? err.message : err.name === "CastError" ? "Invalid record ID." : "Internal server error."
  });
});

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("Set JWT_SECRET to a random value of at least 32 characters.");
  }

  await connectToMongoDB();
  await User.init();
  await User.migrateLegacyPasswords();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

if (require.main === module) {
  start().catch((error) => {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  });
}

module.exports = app;
