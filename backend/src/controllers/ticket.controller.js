const ticketService = require("../services/ticket.service");

const createTicket = async (req, res) => {
  try {
    const ticket = await ticketService.createTicket(req.body);

    res.status(201).json({
      success: true,
      message: "Ticket created successfully",
      data: ticket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create ticket",
      error: error.message
    });
  }
};

const createRouteTicket = async (req, res) => {
  try {
    const ticket = await ticketService.createRouteTicket(req.body);
    return res.status(201).json({
      success: true,
      message: 'Route created successfully',
      data: ticket
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || 'Không thể tạo tuyến bay.'
    });
  }
};

const getTickets = async (req, res) => {
  try {
    const tickets = await ticketService.getTickets();

    res.json({
      success: true,
      data: tickets
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get tickets"
    });
  }
};

const getTicketById = async (req, res) => {
  try {
    const ticket = await ticketService.getTicketById(
      req.params.id
    );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    res.json({
      success: true,
      data: ticket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get ticket"
    });
  }
};

const checkTicket = async (req, res) => {
  try {
    const { bookingCode, fullName } = req.query;

    if (!bookingCode || !fullName) {
      return res.status(400).json({
        success: false,
        message: "Booking code and full name are required"
      });
    }

    const ticket = await ticketService.checkTicket(
      bookingCode,
      fullName
    );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    res.json({
      success: true,
      message: "Ticket verified successfully",
      data: ticket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to verify ticket"
    });
  }
};

const getRoutePrice = async (req, res) => {
  try {
    const { departureCity, arrivalCity } = req.query;

    if (!departureCity || !arrivalCity) {
      return res.status(400).json({
        success: false,
        message: 'Departure and arrival cities are required'
      });
    }

    const price = await ticketService.getRoutePrice(departureCity, arrivalCity);
    return res.json({
      success: true,
      data: { price }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to get route price'
    });
  }
};

const updateTicket = async (req, res) => {
  try {
    const ticket = await ticketService.updateTicket(
      req.params.id,
      req.body
    );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    res.json({
      success: true,
      message: "Ticket updated successfully",
      data: ticket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update ticket",
      error: error.message
    });
  }
};

const deleteTicket = async (req, res) => {
  try {
    const ticket = await ticketService.deleteTicket(
      req.params.id
    );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found"
      });
    }

    res.json({
      success: true,
      message: "Ticket deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete ticket"
    });
  }
};

module.exports = {
  createTicket,
  createRouteTicket,
  getTickets,
  getTicketById,
  checkTicket,
  getRoutePrice,
  updateTicket,
  deleteTicket
};
