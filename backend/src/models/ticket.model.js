const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true
    },

    passenger: {
      fullName: {
        type: String,
        required: true,
        trim: true,
        uppercase: true
      },

      phone: {
        type: String,
        trim: true
      }
    },

    airline: {
      type: String,
      required: true
    },

    flightNumber: {
      type: String,
      required: true,
      uppercase: true
    },

    departure: {
      airport: {
        type: String,
        required: true
      },

      city: {
        type: String,
        required: true
      },

      time: {
        type: Date,
        required: true
      }
    },

    arrival: {
      airport: {
        type: String,
        required: true
      },

      city: {
        type: String,
        required: true
      },

      time: {
        type: Date,
        required: true
      }
    },

    seat: {
      type: String
    },

    ticketClass: {
      type: String,
      enum: ["Economy", "Premium Economy", "Business", "First"],
      default: "Economy"
    },

    price: {
      type: Number,
      min: 0,
      default: 0
    },

    status: {
      type: String,
      enum: [
        "CONFIRMED",
        "PENDING",
        "CANCELLED",
        "COMPLETED"
      ],
      default: "CONFIRMED"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Ticket", ticketSchema);
