import React from "react";
import { Plane, User, LogOut, TicketPlus, Banknote } from "lucide-react";

export default function Navbar({ activePage, onNavigate, currentUser, onLogout }) {
  const isAdmin = currentUser?.role === 'admin';

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="logo" onClick={() => onNavigate('home')}>
          <div className="logo-icon">
            <Plane size={20} />
          </div>

          <span>SkyCheck</span>
        </div>

        <div className="nav-links">
          <a
            href="#home"
            onClick={(e) => { e.preventDefault(); onNavigate('home'); }}
            className={activePage === 'home' ? 'active' : ''}
          >
            Tra cứu vé
          </a>
          <a
            href="#book"
            onClick={(e) => { e.preventDefault(); onNavigate('book'); }}
            className={activePage === 'book' ? 'active' : ''}
          >
            Đăng ký vé mới
          </a>
          {isAdmin && <a
            href="#manage"
            onClick={(e) => { e.preventDefault(); onNavigate('manage'); }}
            className={activePage === 'manage' ? 'active' : ''}
          >
            Quản lý giá
          </a>}
          <a href="#about">Về chúng tôi</a>
        </div>

        <div className="nav-actions">
          <button
            onClick={() => onNavigate('book')}
            className={`nav-book-btn ${activePage === 'book' ? 'active' : ''}`}
          >
            <TicketPlus size={16} /> Đăng ký vé
          </button>

          {isAdmin && <button
            onClick={() => onNavigate('manage')}
            className={`nav-book-btn nav-price-btn ${activePage === 'manage' ? 'active' : ''}`}
          >
            <Banknote size={16} /> Giá vé
          </button>}

          {currentUser ? (
            <div className="user-profile">
              <span className="user-name">
                <User size={16} /> {currentUser.fullName}
              </span>
              <button onClick={onLogout} className="logout-btn" title="Đăng xuất">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button onClick={() => onNavigate('login')} className="nav-button">
              Đăng nhập
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
