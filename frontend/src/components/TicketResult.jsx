import {
  CheckCircle2,
  Plane,
  User,
  Armchair,
  Banknote
} from "lucide-react";
import FlightMap from "./FlightMap";

export default function TicketResult({ ticket }) {
  if (!ticket) return null;

  const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleString("vi-VN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  const formatPrice = (price) => {
    if (!price) return "Chưa cập nhật";
    return `${Number(price).toLocaleString("vi-VN")} đ`;
  };

  return (
    <div className="ticket-result">
      <div className="result-header">
        <div>
          <CheckCircle2 size={34} />

          <div>
            <h2>Vé đã được xác nhận</h2>
            <p>Thông tin vé hợp lệ</p>
          </div>
        </div>

        <span className="status">
          {ticket.status}
        </span>
      </div>

      <div className="ticket-code">
        <span>Mã đặt chỗ</span>
        <strong>{ticket.bookingCode}</strong>
      </div>

      <div className="passenger">
        <User size={20} />

        <div>
          <small>Hành khách</small>
          <strong>{ticket.passenger?.fullName}</strong>
        </div>
      </div>

      <div className="flight-route">
        <div>
          <strong>{ticket.departure?.airport}</strong>
          <span>{ticket.departure?.city}</span>
          <small>
            {formatDate(ticket.departure?.time)}
          </small>
        </div>

        <div className="flight-line">
          <Plane size={24} />
        </div>

        <div>
          <strong>{ticket.arrival?.airport}</strong>
          <span>{ticket.arrival?.city}</span>
          <small>
            {formatDate(ticket.arrival?.time)}
          </small>
        </div>
      </div>

      <div className="ticket-info">
        <div>
          <span>Hãng bay</span>
          <strong>{ticket.airline}</strong>
        </div>

        <div>
          <span>Chuyến bay</span>
          <strong>{ticket.flightNumber}</strong>
        </div>

        <div>
          <span>Hạng vé</span>
          <strong>{ticket.ticketClass}</strong>
        </div>

        <div>
          <span>Ghế</span>
          <strong style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Armchair size={17} />
            {ticket.seat}
          </strong>
        </div>

        <div className="ticket-price-item">
          <span>Giá vé</span>
          <strong><Banknote size={17} /> {formatPrice(ticket.price)}</strong>
        </div>
      </div>

      {/* BẢN ĐỒ TUYẾN ĐƯỜNG BAY TƯƠNG TÁC */}
      <div className="ticket-map-section">
        <FlightMap
          departureCity={ticket.departure?.city}
          arrivalCity={ticket.arrival?.city}
          flightNumber={ticket.flightNumber}
          airline={ticket.airline}
        />
      </div>
    </div>
  );
}
