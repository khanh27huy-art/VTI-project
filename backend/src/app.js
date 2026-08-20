const express = require("express");
const cors = require("cors");

const ticketRoutes = require("./routes/ticket.route");
const authRoutes = require("./routes/auth.route");

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173"
  })
);

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Flight Ticket API is running"
  });
});

app.use("/api/tickets", ticketRoutes);
app.use("/api/auth", authRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

module.exports = app;
