import { useState, useEffect } from "react";

import {
  Search,
  ShieldCheck,
  Clock3,
  PlaneTakeoff
} from "lucide-react";

import Navbar from "../components/Navbar";
import TicketResult from "../components/TicketResult";

import { checkTicket, getCurrentUser } from "../services/ticketApi";

export default function Home({ activePage, onNavigate, autoSearchPNR, onClearAutoSearch }) {
  const [bookingCode, setBookingCode] = useState("");
  const [fullName, setFullName] = useState("");

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Auth States
  const [currentUser, setCurrentUser] = useState(null);

  // Check saved session on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('skycheck_token');
    const savedUser = localStorage.getItem('skycheck_user');

    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (err) {}
    }

    if (savedToken) {
      getCurrentUser(savedToken)
        .then((res) => {
          if (res && res.data) {
            setCurrentUser(res.data);
            localStorage.setItem('skycheck_user', JSON.stringify(res.data));
          }
        })
        .catch(() => {
          localStorage.removeItem('skycheck_token');
          localStorage.removeItem('skycheck_user');
          setCurrentUser(null);
        });
    }
  }, []);

  // Tự động điền & tra cứu khi chuyển từ trang Đăng ký vé
  useEffect(() => {
    if (autoSearchPNR) {
      setBookingCode(autoSearchPNR.bookingCode);
      setFullName(autoSearchPNR.fullName);
      
      setLoading(true);
      setError("");
      setTicket(null);

      checkTicket(autoSearchPNR.bookingCode, autoSearchPNR.fullName)
        .then((result) => {
          setTicket(result.data);
        })
        .catch((err) => {
          setError(err.message || "Không tìm thấy thông tin vé.");
        })
        .finally(() => {
          setLoading(false);
          onClearAutoSearch();
        });
    }
  }, [autoSearchPNR]);

  const handleLogout = () => {
    localStorage.removeItem('skycheck_token');
    localStorage.removeItem('skycheck_user');
    setCurrentUser(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setTicket(null);

    if (!bookingCode || !fullName) {
      setError(
        "Vui lòng nhập đầy đủ mã đặt chỗ và họ tên."
      );
      return;
    }

    try {
      setLoading(true);

      const result = await checkTicket(
        bookingCode,
        fullName
      );

      setTicket(result.data);
    } catch (error) {
      setError(
        error.message || "Không tìm thấy thông tin vé."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <Navbar
        activePage={activePage}
        onNavigate={onNavigate}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <main id="home">
        <section className="hero">
          <div className="hero-overlay" />

          <div className="hero-content">
            <div className="hero-badge">
              <ShieldCheck size={17} />
              Hệ thống xác thực vé trực tuyến
            </div>

            <h1>
              Kiểm tra vé máy bay
              <br />
              <span>nhanh chóng & chính xác</span>
            </h1>

            <p>
              Nhập mã đặt chỗ và họ tên hành khách
              để kiểm tra thông tin chuyến bay của bạn.
            </p>

            <div className="hero-features">
              <div>
                <ShieldCheck size={18} />
                Bảo mật
              </div>

              <div>
                <Clock3 size={18} />
                Kiểm tra 24/7
              </div>

              <div>
                <PlaneTakeoff size={18} />
                Nhanh chóng
              </div>
            </div>
          </div>

          <div className="search-card" id="check">
            <div className="search-title">
              <Search size={23} />

              <div>
                <h2>Tra cứu vé của bạn</h2>
                <p>
                  Nhập thông tin trên vé máy bay
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Mã đặt chỗ / Booking Code</label>

              <input
                type="text"
                placeholder="Ví dụ: ABC123"
                value={bookingCode}
                onChange={(e) =>
                  setBookingCode(
                    e.target.value.toUpperCase()
                  )
                }
              />

              <label>Họ và tên hành khách</label>

              <input
                type="text"
                placeholder="Ví dụ: NGUYEN VAN A"
                value={fullName}
                onChange={(e) =>
                  setFullName(
                    e.target.value.toUpperCase()
                  )
                }
              />

              {error && (
                <div className="error">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "Đang kiểm tra..."
                  : "Kiểm tra vé"}
              </button>
            </form>
          </div>
        </section>

        {ticket && (
          <section className="result-section">
            <TicketResult ticket={ticket} />
          </section>
        )}

        <section className="info-section" id="about">
          <div>
            <ShieldCheck size={30} />
            <h3>An toàn</h3>
            <p>
              Thông tin tra cứu được xử lý an toàn.
            </p>
          </div>

          <div>
            <Clock3 size={30} />
            <h3>24/7</h3>
            <p>
              Kiểm tra thông tin chuyến bay mọi lúc.
            </p>
          </div>

          <div>
            <PlaneTakeoff size={30} />
            <h3>Đơn giản</h3>
            <p>
              Chỉ cần mã đặt chỗ và họ tên.
            </p>
          </div>
        </section>
      </main>

      <footer>
        <div>
          <strong>SkyCheck</strong>
          <span>
            © 2026 Flight Ticket Verification
          </span>
        </div>
      </footer>
    </div>
  );
}
