import React, { useState } from 'react';
import { X, Lock, Mail, User, LogIn, UserPlus } from 'lucide-react';
import { loginUser, registerUser } from '../services/ticketApi';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const result = await loginUser({ email, password });
        localStorage.setItem('skycheck_token', result.token);
        localStorage.setItem('skycheck_user', JSON.stringify(result.data));
        onAuthSuccess(result.data, result.token);
        onClose();
      } else {
        const result = await registerUser({ fullName, email, password });
        localStorage.setItem('skycheck_token', result.token);
        localStorage.setItem('skycheck_user', JSON.stringify(result.data));
        onAuthSuccess(result.data, result.token);
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Xảy ra lỗi khi xác thực');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-modal-overlay">
      <div className="auth-modal-card">
        <button onClick={onClose} className="auth-close-btn">
          <X size={20} />
        </button>

        <div className="auth-header">
          <h2>{mode === 'login' ? 'Đăng Nhập Tài Khoản' : 'Đăng Ký Tài Khoản'}</h2>
          <p>{mode === 'login' ? 'Nhập thông tin để tiếp tục tra cứu vé' : 'Tạo tài khoản mới hoàn toàn miễn phí'}</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'register' && (
            <div className="input-group">
              <label>Họ và tên</label>
              <div className="input-field">
                <User size={18} />
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: NGUYEN VAN A"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="input-group">
            <label>Email</label>
            <div className="input-field">
              <Mail size={18} />
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="input-group">
            <label>Mật khẩu</label>
            <div className="input-field">
              <Lock size={18} />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button type="submit" disabled={loading} className="auth-submit-btn">
            {loading ? (
              'Đang xử lý...'
            ) : mode === 'login' ? (
              <>
                <LogIn size={18} /> Đăng nhập
              </>
            ) : (
              <>
                <UserPlus size={18} /> Đăng ký ngay
              </>
            )}
          </button>
        </form>

        <div className="auth-switch">
          {mode === 'login' ? (
            <span>
              Chưa có tài khoản?{' '}
              <button onClick={() => { setMode('register'); setError(''); }}>
                Đăng ký tài khoản mới
              </button>
            </span>
          ) : (
            <span>
              Đã có tài khoản?{' '}
              <button onClick={() => { setMode('login'); setError(''); }}>
                Đăng nhập ngay
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
