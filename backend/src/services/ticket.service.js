const Ticket = require('../models/ticket.model');
const mongoose = require('mongoose');

const initialTickets = [
  {
    bookingCode: 'VN8899',
    passenger: {
      fullName: 'NGUYEN VAN A',
      phone: '0901234567'
    },
    airline: 'Vietnam Airlines',
    flightNumber: 'VN210',
    departure: {
      airport: 'Sân bay Nội Bài (HAN)',
      city: 'Hà Nội',
      time: new Date('2026-08-25T06:00:00.000Z')
    },
    arrival: {
      airport: 'Sân bay Tân Sơn Nhất (SGN)',
      city: 'TP. Hồ Chí Minh',
      time: new Date('2026-08-25T08:10:00.000Z')
    },
    seat: '12A',
    ticketClass: 'Economy',
    price: 1590000,
    status: 'CONFIRMED'
  },
  {
    bookingCode: 'VJ1520',
    passenger: {
      fullName: 'TRAN THI B',
      phone: '0912345678'
    },
    airline: 'Vietjet Air',
    flightNumber: 'VJ152',
    departure: {
      airport: 'Sân bay Nội Bài (HAN)',
      city: 'Hà Nội',
      time: new Date('2026-08-25T09:30:00.000Z')
    },
    arrival: {
      airport: 'Sân bay Tân Sơn Nhất (SGN)',
      city: 'TP. Hồ Chí Minh',
      time: new Date('2026-08-25T11:45:00.000Z')
    },
    seat: '24C',
    ticketClass: 'Economy',
    price: 1290000,
    status: 'CONFIRMED'
  },
  {
    bookingCode: 'QH2040',
    passenger: {
      fullName: 'LE VAN C',
      phone: '0987654321'
    },
    airline: 'Bamboo Airways',
    flightNumber: 'QH204',
    departure: {
      airport: 'Sân bay Nội Bài (HAN)',
      city: 'Hà Nội',
      time: new Date('2026-08-25T13:15:00.000Z')
    },
    arrival: {
      airport: 'Sân bay Tân Sơn Nhất (SGN)',
      city: 'TP. Hồ Chí Minh',
      time: new Date('2026-08-25T15:25:00.000Z')
    },
    seat: '03B',
    ticketClass: 'Business',
    price: 3890000,
    status: 'CONFIRMED'
  },
  {
    bookingCode: 'VN1621',
    passenger: { fullName: 'PHAM MINH D', phone: '0905551212' },
    airline: 'Vietnam Airlines',
    flightNumber: 'VN162',
    departure: {
      airport: 'Sân bay Nội Bài (HAN)',
      city: 'Hà Nội',
      time: new Date('2026-08-26T07:00:00.000Z')
    },
    arrival: {
      airport: 'Sân bay Đà Nẵng (DAD)',
      city: 'Đà Nẵng',
      time: new Date('2026-08-26T08:25:00.000Z')
    },
    seat: '08C',
    ticketClass: 'Economy',
    price: 1090000,
    status: 'CONFIRMED'
  },
  {
    bookingCode: 'VJ3261',
    passenger: { fullName: 'DOAN THI E', phone: '0906662323' },
    airline: 'Vietjet Air',
    flightNumber: 'VJ326',
    departure: {
      airport: 'Sân bay Tân Sơn Nhất (SGN)',
      city: 'TP. Hồ Chí Minh',
      time: new Date('2026-08-26T10:15:00.000Z')
    },
    arrival: {
      airport: 'Sân bay Phú Quốc (PQC)',
      city: 'Phú Quốc',
      time: new Date('2026-08-26T11:15:00.000Z')
    },
    seat: '16D',
    ticketClass: 'Economy',
    price: 890000,
    status: 'CONFIRMED'
  },
  {
    bookingCode: 'QH1825',
    passenger: { fullName: 'NGUYEN THI F', phone: '0907773434' },
    airline: 'Bamboo Airways',
    flightNumber: 'QH182',
    departure: {
      airport: 'Sân bay Nội Bài (HAN)',
      city: 'Hà Nội',
      time: new Date('2026-08-26T12:30:00.000Z')
    },
    arrival: {
      airport: 'Sân bay Phú Quốc (PQC)',
      city: 'Phú Quốc',
      time: new Date('2026-08-26T14:45:00.000Z')
    },
    seat: '05A',
    ticketClass: 'Economy',
    price: 1790000,
    status: 'CONFIRMED'
  },
  {
    bookingCode: 'VJ6342',
    passenger: { fullName: 'TRAN VAN G', phone: '0908884545' },
    airline: 'Vietjet Air',
    flightNumber: 'VJ634',
    departure: {
      airport: 'Sân bay Tân Sơn Nhất (SGN)',
      city: 'TP. Hồ Chí Minh',
      time: new Date('2026-08-26T15:00:00.000Z')
    },
    arrival: {
      airport: 'Sân bay Đà Nẵng (DAD)',
      city: 'Đà Nẵng',
      time: new Date('2026-08-26T16:25:00.000Z')
    },
    seat: '21B',
    ticketClass: 'Economy',
    price: 990000,
    status: 'CONFIRMED'
  }
];

let mockTicketsStore = initialTickets.map((t, idx) => ({ _id: `tkt-${idx + 1}`, ...t }));

class TicketService {
  // Tự động seed dữ liệu nếu DB Mongo đang trống
  async ensureSeedData() {
    if (mongoose.connection.readyState === 1) {
      const seedOperations = initialTickets.map((ticket) => ({
        updateOne: {
          filter: { bookingCode: ticket.bookingCode },
          update: { $setOnInsert: ticket },
          upsert: true
        }
      }));
      const result = await Ticket.bulkWrite(seedOperations);
      if (result.upsertedCount > 0) {
        console.log(`🌱 Đã bổ sung ${result.upsertedCount} vé mẫu vào MongoDB!`);
      }

      const routeDefaults = Object.values(initialTickets.reduce((routes, ticket) => {
        const routeKey = `${ticket.departure.city}__${ticket.arrival.city}`;
        if (!routes[routeKey]) {
          routes[routeKey] = {
            departure: ticket.departure.city,
            arrival: ticket.arrival.city,
            price: ticket.price
          };
        }
        return routes;
      }, {}));
      const missingPriceOperations = routeDefaults.map((route) => ({
        updateMany: {
          filter: {
            'departure.city': route.departure,
            'arrival.city': route.arrival,
            $or: [
              { price: { $exists: false } },
              { price: null },
              { price: 0 }
            ]
          },
          update: { $set: { price: route.price } }
        }
      }));
      const priceResult = await Ticket.bulkWrite(missingPriceOperations);
      if (priceResult.modifiedCount > 0) {
        console.log(`💰 Đã cập nhật giá cho ${priceResult.modifiedCount} vé mẫu cũ.`);
      }
    }
  }

  // Lấy tất cả danh sách vé
  async getTickets() {
    await this.ensureSeedData();
    if (mongoose.connection.readyState === 1) {
      const tickets = await Ticket.find().sort({ createdAt: -1 });
      return tickets;
    }
    return mockTicketsStore;
  }

  // Tra cứu kiểm tra vé bằng bookingCode & fullName
  async checkTicket(bookingCode, fullName) {
    await this.ensureSeedData();
    const codeUpper = bookingCode.trim().toUpperCase();
    const nameUpper = fullName.trim().toUpperCase();

    if (mongoose.connection.readyState === 1) {
      const escapedName = nameUpper.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const ticket = await Ticket.findOne({
        bookingCode: codeUpper,
        'passenger.fullName': { $regex: new RegExp(escapedName, 'i') }
      });
      if (ticket) return ticket;
    }

    return mockTicketsStore.find(
      (t) =>
        t.bookingCode.toUpperCase() === codeUpper &&
        t.passenger.fullName.toUpperCase().includes(nameUpper)
    ) || null;
  }

  async getRoutePrice(departureCity, arrivalCity) {
    await this.ensureSeedData();
    const cleanDeparture = departureCity.trim();
    const cleanArrival = arrivalCity.trim();

    if (mongoose.connection.readyState === 1) {
      const ticket = await Ticket.findOne({
        'departure.city': cleanDeparture,
        'arrival.city': cleanArrival,
        price: { $gt: 0 }
      }).sort({ updatedAt: -1 });
      return ticket ? Number(ticket.price || 0) : null;
    }

    const ticket = mockTicketsStore.find(
      (item) => item.departure.city === cleanDeparture &&
        item.arrival.city === cleanArrival &&
        Number(item.price || 0) > 0
    );
    return ticket ? Number(ticket.price || 0) : null;
  }

  // Lấy chi tiết vé theo ID
  async getTicketById(id) {
    await this.ensureSeedData();
    if (mongoose.connection.readyState === 1) {
      try {
        const ticket = await Ticket.findById(id);
        if (ticket) return ticket;
      } catch (err) {
        // ID không khớp format Mongo ObjectId
      }
    }
    return mockTicketsStore.find((t) => t._id === id || t.bookingCode === id) || null;
  }

  // Tạo mới vé
  async createTicket(ticketData) {
    if (mongoose.connection.readyState === 1) {
      const newTicket = new Ticket(ticketData);
      return await newTicket.save();
    }
    const created = { _id: `tkt-${Date.now()}`, ...ticketData };
    mockTicketsStore.push(created);
    return created;
  }

  async createRouteTicket(routeData) {
    const {
      departureCity,
      arrivalCity,
      departureAirport,
      arrivalAirport,
      airline,
      flightNumber,
      price
    } = routeData;

    if (departureCity === arrivalCity) {
      throw new Error('Điểm đi và điểm đến không được trùng nhau.');
    }

    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      throw new Error('Giá tuyến phải lớn hơn 0.');
    }

    if (mongoose.connection.readyState === 1) {
      const existingRoute = await Ticket.findOne({
        'departure.city': departureCity,
        'arrival.city': arrivalCity
      });
      if (existingRoute) {
        throw new Error('Tuyến bay này đã tồn tại. Hãy chỉnh giá ở dòng tuyến hiện có.');
      }

      return Ticket.create({
        bookingCode: `RT${Date.now().toString().slice(-8)}`,
        passenger: { fullName: 'ROUTE PRICE TEMPLATE' },
        airline,
        flightNumber: flightNumber.toUpperCase(),
        departure: { airport: departureAirport, city: departureCity, time: new Date() },
        arrival: { airport: arrivalAirport, city: arrivalCity, time: new Date() },
        seat: 'TEMPLATE',
        ticketClass: 'Economy',
        price: numericPrice,
        status: 'CONFIRMED'
      });
    }

    const existingRoute = mockTicketsStore.find(
      (ticket) => ticket.departure.city === departureCity && ticket.arrival.city === arrivalCity
    );
    if (existingRoute) {
      throw new Error('Tuyến bay này đã tồn tại. Hãy chỉnh giá ở dòng tuyến hiện có.');
    }

    const created = {
      _id: `route-${Date.now()}`,
      bookingCode: `RT${Date.now().toString().slice(-8)}`,
      passenger: { fullName: 'ROUTE PRICE TEMPLATE' },
      airline,
      flightNumber: flightNumber.toUpperCase(),
      departure: { airport: departureAirport, city: departureCity, time: new Date() },
      arrival: { airport: arrivalAirport, city: arrivalCity, time: new Date() },
      seat: 'TEMPLATE',
      ticketClass: 'Economy',
      price: numericPrice,
      status: 'CONFIRMED'
    };
    mockTicketsStore.push(created);
    return created;
  }

  // Cập nhật thông tin vé
  async updateTicket(id, updateData) {
    if (mongoose.connection.readyState === 1) {
      try {
        const updated = await Ticket.findByIdAndUpdate(id, updateData, { new: true });
        if (updated) return updated;
      } catch (err) {
        // ID không khớp format Mongo ObjectId
      }
    }
    const index = mockTicketsStore.findIndex((t) => t._id === id || t.bookingCode === id);
    if (index !== -1) {
      mockTicketsStore[index] = { ...mockTicketsStore[index], ...updateData };
      return mockTicketsStore[index];
    }
    return null;
  }

  // Xóa vé
  async deleteTicket(id) {
    if (mongoose.connection.readyState === 1) {
      try {
        const deleted = await Ticket.findByIdAndDelete(id);
        if (deleted) return deleted;
      } catch (err) {
        // ID không khớp format Mongo ObjectId
      }
    }
    const index = mockTicketsStore.findIndex((t) => t._id === id || t.bookingCode === id);
    if (index !== -1) {
      const deleted = mockTicketsStore[index];
      mockTicketsStore.splice(index, 1);
      return deleted;
    }
    return null;
  }
}

module.exports = new TicketService();
