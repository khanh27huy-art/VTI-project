import { useState } from 'react';
import { ArrowLeft, KeyRound, Lock, LogIn, Mail, ShieldCheck } from 'lucide-react';
import { loginUser } from '../services/ticketApi';

export default function AdminLogin({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await loginUser({ email, password });
      if (result.data?.role !== 'admin') {
        throw new Error('Tài khoản này không có quyền quản trị SkyCheck.');
      }

      localStorage.setItem('skycheck_token', result.token);
      localStorage.setItem('skycheck_user', JSON.stringify(result.data));
      onNavigate('manage');
    } catch (requestError) {
      setError(requestError.message || 'Đăng nhập quản trị thất bại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">
        <button type="button" className="admin-back-link" onClick={() => onNavigate('home')}>
          <ArrowLeft size={17} /> Về SkyCheck
        </button>

        <div className="admin-login-heading">
          <div className="admin-lock-icon"><KeyRound size={25} /></div>
          <p>SKYCHECK ADMIN CONSOLE</p>
          <h1>Đăng nhập quản trị</h1>
          <span>Chỉ tài khoản được cấp quyền mới có thể chỉnh sửa giá tuyến bay.</span>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <label className="login-field">
            <span>Email quản trị</span>
            <div><Mail size={17} /><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@example.com" /></div>
          </label>

          <label className="login-field">
            <span>Mật khẩu</span>
            <div><Lock size={17} /><input type="password" required minLength="6" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Nhập mật khẩu quản trị" /></div>
          </label>

          {error && <div className="login-error" role="alert">{error}</div>}

          <button type="submit" className="login-submit admin-submit" disabled={loading}>
            {loading ? 'Đang xác thực...' : <><LogIn size={18} /> Vào trang quản trị</>}
          </button>
        </form>

        <div className="admin-security-note"><ShieldCheck size={16} /> Phiên đăng nhập được bảo vệ bằng JWT</div>
      </div>
    </main>
  );
}
