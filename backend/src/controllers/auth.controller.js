const authService = require('../services/auth.service');

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng điền đầy đủ Họ tên, Email và Mật khẩu.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Mật khẩu phải chứa ít nhất 6 ký tự.'
      });
    }

    const result = await authService.register({ fullName, email, password });

    return res.status(201).json({
      success: true,
      message: 'Đăng ký tài khoản thành công!',
      data: result.user,
      token: result.token
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || 'Không thể đăng ký tài khoản.',
      error: error.message
    });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng điền Email và Mật khẩu.'
      });
    }

    const result = await authService.login({ email, password });

    return res.status(200).json({
      success: true,
      message: 'Đăng nhập thành công!',
      data: result.user,
      token: result.token
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message || 'Đăng nhập thất bại.',
      error: error.message
    });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await authService.getUserById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin tài khoản.'
      });
    }

    return res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Lỗi máy chủ khi lấy thông tin tài khoản.',
      error: error.message
    });
  }
};

module.exports = {
  register,
  login,
  getMe
};
