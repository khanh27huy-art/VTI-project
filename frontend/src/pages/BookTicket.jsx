import React, { useEffect, useState } from 'react';
import { Plane, User, Phone, MapPin, Calendar, Armchair, Ticket, CheckCircle2, Sparkles, Wand2, ShieldCheck, ArrowRight, Clock3, ArrowLeft } from 'lucide-react';
import { createTicket, getRoutePrice } from '../services/ticketApi';

const AIRPORTS = [
  { city: 'Hà Nội', airport: 'Sân bay Nội Bài (HAN)' },
  { city: 'TP. Hồ Chí Minh', airport: 'Sân bay Tân Sơn Nhất (SGN)' },
  { city: 'Đà Nẵng', airport: 'Sân bay Đà Nẵng (DAD)' },
  { city: 'Phú Quốc', airport: 'Sân bay Phú Quốc (PQC)' },
  { city: 'Nha Trang', airport: 'Sân bay Cam Ranh (CXR)' },
  { city: 'Hải Phòng', airport: 'Sân bay Cát Bi (HPH)' },
  { city: 'Đà Lạt', airport: 'Sân bay Liên Khương (DLI)' },
  { city: 'Huế', airport: 'Sân bay Phú Bài (HUI)' }
];

const formatPrice = (value) => `${Number(value || 0).toLocaleString('vi-VN')} đ`;

export default function BookTicket({ onNavigate, onNavigateToCheck }) {
  const [bookingCode, setBookingCode] = useState('SK8899');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [airline, setAirline] = useState('Vietnam Airlines');
  const [flightNumber, setFlightNumber] = useState('VN210');
  
  const [depCity, setDepCity] = useState('Hà Nội');
  const [depAirport, setDepAirport] = useState('Sân bay Nội Bài (HAN)');
  const [depTime, setDepTime] = useState('2026-08-25T08:30');

  const [arrCity, setArrCity] = useState('TP. Hồ Chí Minh');
  const [arrAirport, setArrAirport] = useState('Sân bay Tân Sơn Nhất (SGN)');
  const [arrTime, setArrTime] = useState('2026-08-25T10:45');

  const [seat, setSeat] = useState('12A');
  const [ticketClass, setTicketClass] = useState('Economy');
  const [price, setPrice] = useState('');
  const [priceLoading, setPriceLoading] = useState(false);
  const [routePriceMessage, setRoutePriceMessage] = useState('');
  const [status, setStatus] = useState('CONFIRMED');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successTicket, setSuccessTicket] = useState(null);

  useEffect(() => {
    let active = true;
    setPriceLoading(true);
    setRoutePriceMessage('');

    getRoutePrice(depCity, arrCity)
      .then((result) => {
        if (!active) return;
        if (result.data?.price === null || result.data?.price === undefined) {
          setPrice('');
          setRoutePriceMessage('Tuyến này chưa được cấu hình giá. Vui lòng liên hệ quản trị viên.');
          return;
        }
        setPrice(String(result.data.price));
      })
      .catch(() => {
        if (active) {
          setPrice('');
          setRoutePriceMessage('Không thể tải giá tuyến. Vui lòng thử lại.');
        }
      })
      .finally(() => {
        if (active) setPriceLoading(false);
      });

    return () => {
      active = false;
    };
  }, [depCity, arrCity]);

  // Sinh mã PNR ngẫu nhiên
  const generateRandomPNR = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = 'SK';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setBookingCode(code);
  };

  const handleDepCityChange = (city) => {
    setDepCity(city);
    const found = AIRPORTS.find((a) => a.city === city);
    if (found) setDepAirport(found.airport);
  };

  const handleArrCityChange = (city) => {
    setArrCity(city);
    const found = AIRPORTS.find((a) => a.city === city);
    if (found) setArrAirport(found.airport);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!price || Number(price) <= 0) {
      setError('Tuyến bay chưa có giá hợp lệ. Vui lòng chọn tuyến đã được cấu hình.');
      return;
    }

    setLoading(true);

    const payload = {
      bookingCode,
      passenger: {
        fullName: fullName.trim().toUpperCase(),
        phone: phone.trim()
      },
      airline,
      flightNumber: flightNumber.trim().toUpperCase(),
      departure: {
        airport: depAirport,
        city: depCity,
        time: new Date(depTime).toISOString()
      },
      arrival: {
        airport: arrAirport,
        city: arrCity,
        time: new Date(arrTime).toISOString()
      },
      seat: seat.trim().toUpperCase(),
      ticketClass,
      price: Number(price),
      status
    };

    try {
      const res = await createTicket(payload);
      setSuccessTicket(res.data);
    } catch (err) {
      setError(err.message || 'Không thể đăng ký vé máy bay. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="booking-page">
      <div className="booking-container">
        <div className="booking-topbar">
          <button type="button" className="booking-back-link" onClick={() => onNavigate('home')}>
            <ArrowLeft size={17} /> Về trang tra cứu
          </button>
          <div className="booking-brand">
            <span className="booking-brand-mark"><Plane size={19} /></span>
            <span>SkyCheck <small>BOOKING DESK</small></span>
          </div>
          <div className="booking-secure"><ShieldCheck size={16} /> Thông tin được bảo mật</div>
        </div>

        <div className="booking-header">
          <span className="booking-badge">
            <Sparkles size={16} /> Đăng Ký Vé Máy Bay Mới
          </span>
          <h1>Đăng Ký Thông Tin Vé</h1>
          <p>Hoàn tất thông tin bên dưới để tạo hồ sơ chuyến bay và cấp mã đặt chỗ.</p>
          <div className="booking-steps" aria-label="Tiến trình đăng ký vé">
            <div className="booking-step active"><span>1</span><strong>Thông tin vé</strong></div>
            <div className="booking-step-line" />
            <div className="booking-step"><span>2</span><strong>Xác nhận</strong></div>
            <div className="booking-step-line" />
            <div className="booking-step"><span>3</span><strong>Hoàn tất</strong></div>
          </div>
        </div>

        {successTicket ? (
          <div className="booking-success-card">
            <div className="success-icon">
              <CheckCircle2 size={48} />
            </div>
            <h2>Đăng Ký Vé Thành Công!</h2>
            <p>Mã đặt chỗ của bạn đã được lưu vào hệ thống cơ sở dữ liệu.</p>

            <div className="pnr-box">
              <span>MÃ ĐẶT CHỖ (PNR)</span>
              <strong>{successTicket.bookingCode}</strong>
            </div>

            <div className="success-details">
              <div>
                <span>Hành khách:</span> <strong>{successTicket.passenger?.fullName}</strong>
              </div>
              <div>
                <span>Chuyến bay:</span> <strong>{successTicket.airline} ({successTicket.flightNumber})</strong>
              </div>
              <div>
                <span>Hành trình:</span> <strong>{successTicket.departure?.city} ➔ {successTicket.arrival?.city}</strong>
              </div>
              <div>
                <span>Giá vé:</span> <strong className="success-price">{formatPrice(successTicket.price)}</strong>
              </div>
            </div>

            <div className="success-actions">
              <button
                onClick={() => {
                  setSuccessTicket(null);
                  generateRandomPNR();
                }}
                className="btn-secondary"
              >
                Đăng ký vé khác
              </button>

              <button
                onClick={() => onNavigateToCheck(successTicket.bookingCode, successTicket.passenger?.fullName)}
                className="btn-primary"
              >
                Tra cứu vé này ngay
              </button>
            </div>
          </div>
        ) : (
          <div className="booking-layout">
            <div className="booking-form-card">
            <form onSubmit={handleSubmit}>
              
              {/* PHẦN 1: MÃ PNR & THÔNG TIN HÀNH KHÁCH */}
              <div className="form-section">
                <h3><User size={18} /> Thông tin Hành khách</h3>
                
                <div className="form-grid">
                  <div className="form-group">
                    <label>Mã đặt chỗ (PNR Code)</label>
                    <div className="input-with-button">
                      <input
                        type="text"
                        required
                        value={bookingCode}
                        onChange={(e) => setBookingCode(e.target.value.toUpperCase())}
                        placeholder="Ví dụ: SK8899"
                      />
                      <button
                        type="button"
                        onClick={generateRandomPNR}
                        className="btn-gen"
                        title="Tự động sinh mã PNR ngẫu nhiên"
                      >
                        <Wand2 size={16} /> Tạo mã
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Họ và tên hành khách</label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: NGUYEN VAN A"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label>Số điện thoại liên hệ</label>
                    <input
                      type="tel"
                      placeholder="Ví dụ: 0901234567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* PHẦN 2: THÔNG TIN HÃNG BAY & CHUYẾN BAY */}
              <div className="form-section">
                <h3><Plane size={18} /> Thông tin Hãng bay & Hạng ghế</h3>
                
                <div className="form-grid">
                  <div className="form-group">
                    <label>Hãng hàng không</label>
                    <select value={airline} onChange={(e) => setAirline(e.target.value)}>
                      <option value="Vietnam Airlines">Vietnam Airlines</option>
                      <option value="Vietjet Air">Vietjet Air</option>
                      <option value="Bamboo Airways">Bamboo Airways</option>
                      <option value="Vietravel Airlines">Vietravel Airlines</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Số hiệu chuyến bay</label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: VN210, VJ152..."
                      value={flightNumber}
                      onChange={(e) => setFlightNumber(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label>Hạng vé</label>
                    <select value={ticketClass} onChange={(e) => setTicketClass(e.target.value)}>
                      <option value="Economy">Economy (Phổ thông)</option>
                      <option value="Premium Economy">Premium Economy</option>
                      <option value="Business">Business (Thương gia)</option>
                      <option value="First">First (Hạng nhất)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Số ghế ngồi</label>
                    <input
                      type="text"
                      placeholder="Ví dụ: 12A, 18C..."
                      value={seat}
                      onChange={(e) => setSeat(e.target.value)}
                    />
                  </div>

                  <div className="form-group price-field">
                    <label>Giá tuyến bay (VND)</label>
                    <div className="price-input-wrap">
                      <input
                        type="number"
                        readOnly
                        value={price}
                        placeholder={priceLoading ? 'Đang tải giá...' : 'Chưa có giá'}
                      />
                      <span>VND</span>
                    </div>
                    <small className={`field-hint ${routePriceMessage ? 'field-hint-error' : ''}`}>
                      {priceLoading ? 'Đang lấy giá theo tuyến...' : routePriceMessage || `Tổng giá: ${formatPrice(price)}`}
                    </small>
                  </div>

                  <div className="form-group">
                    <label>Trạng thái vé</label>
                    <select value={status} onChange={(e) => setStatus(e.target.value)}>
                      <option value="CONFIRMED">CONFIRMED (Đã xác nhận)</option>
                      <option value="PENDING">PENDING (Chờ thanh toán)</option>
                      <option value="CANCELLED">CANCELLED (Đã hủy)</option>
                      <option value="COMPLETED">COMPLETED (Đã hoàn thành)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* PHẦN 3: LỊCH TRÌNH BAY */}
              <div className="form-section">
                <h3><MapPin size={18} /> Lịch trình & Thời gian bay</h3>
                
                <div className="form-grid">
                  {/* Điểm đi */}
                  <div className="form-group">
                    <label>Thành phố đi</label>
                    <select value={depCity} onChange={(e) => handleDepCityChange(e.target.value)}>
                      {AIRPORTS.map((item) => (
                        <option key={`dep-${item.city}`} value={item.city}>
                          {item.city}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Sân bay đi</label>
                    <input
                      type="text"
                      required
                      value={depAirport}
                      onChange={(e) => setDepAirport(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label>Thời gian khởi hành</label>
                    <input
                      type="datetime-local"
                      required
                      value={depTime}
                      onChange={(e) => setDepTime(e.target.value)}
                    />
                  </div>

                  {/* Điểm đến */}
                  <div className="form-group">
                    <label>Thành phố đến</label>
                    <select value={arrCity} onChange={(e) => handleArrCityChange(e.target.value)}>
                      {AIRPORTS.map((item) => (
                        <option key={`arr-${item.city}`} value={item.city}>
                          {item.city}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Sân bay đến</label>
                    <input
                      type="text"
                      required
                      value={arrAirport}
                      onChange={(e) => setArrAirport(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label>Thời gian hạ cánh</label>
                    <input
                      type="datetime-local"
                      required
                      value={arrTime}
                      onChange={(e) => setArrTime(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {error && <div className="error">{error}</div>}

              <button type="submit" disabled={loading} className="btn-submit">
                {loading ? 'Đang khởi tạo vé...' : <><Ticket size={18} /> Đăng ký vé máy bay <ArrowRight size={18} /></>}
              </button>

            </form>
            </div>

            <aside className="booking-sidebar">
              <div className="flight-preview-card">
                <div className="preview-label"><span>FLIGHT PREVIEW</span><span className="preview-status">{status}</span></div>
                <div className="preview-airline"><span className="airline-logo"><Plane size={18} /></span><strong>{airline}</strong><span>{flightNumber.toUpperCase()}</span></div>
                <div className="preview-route">
                  <div><strong>{depCity}</strong><small>{depTime ? new Date(depTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '--:--'}</small><span>{depAirport.match(/\(([^)]+)\)/)?.[1] || '---'}</span></div>
                  <div className="preview-route-line"><Plane size={17} /></div>
                  <div className="preview-arrival"><strong>{arrCity}</strong><small>{arrTime ? new Date(arrTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '--:--'}</small><span>{arrAirport.match(/\(([^)]+)\)/)?.[1] || '---'}</span></div>
                </div>
                <div className="preview-meta"><span><Calendar size={14} /> {depTime ? new Date(depTime).toLocaleDateString('vi-VN') : '--/--/----'}</span><span><Armchair size={14} /> Ghế {seat || '---'}</span></div>
                <div className="preview-price"><span>TỔNG GIÁ VÉ</span><strong>{formatPrice(price)}</strong></div>
              </div>

              <div className="booking-help-card">
                <div className="help-icon"><Clock3 size={18} /></div>
                <div><strong>Kiểm tra kỹ trước khi gửi</strong><p>Hãy đảm bảo họ tên và thời gian bay khớp với vé gốc để tra cứu sau này chính xác.</p></div>
              </div>
            </aside>
          </div>
        )}

      </div>
    </div>
  );
}
