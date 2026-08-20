import { useState } from 'react';
import { ArrowLeft, Lock, LogIn, Mail, Plane, ShieldCheck, UserPlus } from 'lucide-react';
import { loginUser, registerUser } from '../services/ticketApi';

export default function Login({ onNavigate }) {
  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = mode === 'login'
        ? await loginUser({ email, password })
        : await registerUser({ fullName, email, password });

      localStorage.setItem('skycheck_token', result.token);
      localStorage.setItem('skycheck_user', JSON.stringify(result.data));
      onNavigate('home');
    } catch (requestError) {
      setError(requestError.message || 'Không thể xác thực tài khoản.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
    setError('');
  };

  return (
    <main className="login-page">
      <div className="login-shell">
        <section className="login-intro">
          <button type="button" className="login-back-link" onClick={() => onNavigate('home')}>
            <ArrowLeft size={17} /> Về trang tra cứu
          </button>

          <div className="login-intro-content">
            <span className="login-brand-mark"><Plane size={23} /></span>
            <p className="login-eyebrow">SKYCHECK ACCOUNT</p>
            <h1>Quản lý hành trình của bạn thật nhẹ nhàng.</h1>
            <p className="login-intro-copy">
              Đăng nhập để lưu phiên làm việc và tiếp tục tra cứu thông tin vé nhanh chóng, chính xác.
            </p>
            <div className="login-trust"><ShieldCheck size={17} /> Bảo mật với xác thực JWT</div>
          </div>
        </section>

        <section className="login-card" aria-labelledby="login-title">
          <div className="login-card-heading">
            <p className="login-card-kicker">Chào mừng bạn trở lại</p>
            <h2 id="login-title">{mode === 'login' ? 'Đăng nhập tài khoản' : 'Tạo tài khoản mới'}</h2>
            <p>{mode === 'login' ? 'Nhập thông tin để tiếp tục sử dụng SkyCheck.' : 'Đăng ký miễn phí để bắt đầu quản lý vé.'}</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {mode === 'register' && (
              <label className="login-field">
                <span>Họ và tên</span>
                <div><UserPlus size={17} /><input type="text" required value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="NGUYEN VAN A" /></div>
              </label>
            )}

            <label className="login-field">
              <span>Email</span>
              <div><Mail size={17} /><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" /></div>
            </label>

            <label className="login-field">
              <span>Mật khẩu</span>
              <div><Lock size={17} /><input type="password" required minLength="6" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Nhập mật khẩu" /></div>
            </label>

            {error && <div className="login-error" role="alert">{error}</div>}

            <button type="submit" className="login-submit" disabled={loading}>
              {loading ? 'Đang xử lý...' : <>{mode === 'login' ? <LogIn size={18} /> : <UserPlus size={18} />} {mode === 'login' ? 'Đăng nhập' : 'Đăng ký tài khoản'}</>}
            </button>
          </form>

          <p className="login-switch">
            {mode === 'login' ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'}{' '}
            <button type="button" onClick={switchMode}>{mode === 'login' ? 'Đăng ký ngay' : 'Đăng nhập'}</button>
          </p>
          <button type="button" className="login-admin-link" onClick={() => onNavigate('admin-login')}>
            <ShieldCheck size={14} /> Đăng nhập quản trị SkyCheck
          </button>
        </section>
      </div>
    </main>
  );
}
