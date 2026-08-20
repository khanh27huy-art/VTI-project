const express = require("express");
const { verifyToken } = require("../middlewares/auth.middleware");
const { requireAdmin } = require("../middlewares/admin.middleware");

const router = express.Router();

const {
  createTicket,
  createRouteTicket,
  getTickets,
  getTicketById,
  checkTicket,
  getRoutePrice,
  updateTicket,
  deleteTicket
} = require("../controllers/ticket.controller");

router.post("/", createTicket);

router.post("/route", verifyToken, requireAdmin, createRouteTicket);

router.get("/", verifyToken, requireAdmin, getTickets);

router.get("/check", checkTicket);

router.get("/route-price", getRoutePrice);

router.get("/:id", getTicketById);

router.put("/:id", verifyToken, requireAdmin, updateTicket);

router.delete("/:id", deleteTicket);

module.exports = router;
