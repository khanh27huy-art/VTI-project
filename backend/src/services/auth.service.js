const User = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const JWT_SECRET = process.env.JWT_SECRET || 'skycheck_jwt_secret_key_2026_super_secure';
const JWT_EXPIRES_IN = '7d';

const isConfiguredAdmin = (email) => {
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  return Boolean(adminEmail) && email.trim().toLowerCase() === adminEmail;
};

let mockUsersStore = [];

class AuthService {
  // Tạo JWT Token
  generateToken(payload) {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  }

  // Đăng ký tài khoản
  async register({ fullName, email, password }) {
    const cleanEmail = email.trim().toLowerCase();

    if (mongoose.connection.readyState === 1) {
      const existingUser = await User.findOne({ email: cleanEmail });
      if (existingUser) {
        throw new Error('Email này đã được sử dụng. Vui lòng thử email khác.');
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const user = new User({
        fullName: fullName.trim(),
        email: cleanEmail,
        password: hashedPassword,
        role: isConfiguredAdmin(cleanEmail) ? 'admin' : 'user'
      });

      await user.save();

      const token = this.generateToken({
        id: user._id,
        email: user.email,
        role: user.role === 'admin' || isConfiguredAdmin(user.email) ? 'admin' : 'user'
      });

      return {
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role === 'admin' || isConfiguredAdmin(user.email) ? 'admin' : 'user'
        },
        token
      };
    }

    // Fallback Mock User Register
    const mockExists = mockUsersStore.find((u) => u.email === cleanEmail);
    if (mockExists) {
      throw new Error('Email này đã được sử dụng (Mock Store).');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const mockId = `usr-${Date.now()}`;

    const newUser = {
      id: mockId,
      fullName: fullName.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role: isConfiguredAdmin(cleanEmail) ? 'admin' : 'user'
    };

    mockUsersStore.push(newUser);

    const token = this.generateToken({
      id: mockId,
      email: cleanEmail,
      role: newUser.role
    });

    return {
      user: {
        id: mockId,
        fullName: newUser.fullName,
        email: newUser.email,
        role: newUser.role
      },
      token
    };
  }

  // Đăng nhập
  async login({ email, password }) {
    const cleanEmail = email.trim().toLowerCase();

    if (mongoose.connection.readyState === 1) {
      const user = await User.findOne({ email: cleanEmail });
      if (!user) {
        throw new Error('Email hoặc mật khẩu không chính xác.');
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        throw new Error('Email hoặc mật khẩu không chính xác.');
      }

      const token = this.generateToken({
        id: user._id,
        email: user.email,
        role: user.role === 'admin' || isConfiguredAdmin(user.email) ? 'admin' : 'user'
      });

      return {
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role === 'admin' || isConfiguredAdmin(user.email) ? 'admin' : 'user'
        },
        token
      };
    }

    // Fallback Mock User Login
    const user = mockUsersStore.find((u) => u.email === cleanEmail);
    if (!user) {
      throw new Error('Email hoặc mật khẩu không chính xác.');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error('Email hoặc mật khẩu không chính xác.');
    }

    const token = this.generateToken({
      id: user.id,
      email: user.email,
      role: user.role === 'admin' || isConfiguredAdmin(user.email) ? 'admin' : 'user'
    });

    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role === 'admin' || isConfiguredAdmin(user.email) ? 'admin' : 'user'
      },
      token
    };
  }

  // Lấy thông tin người dùng từ ID
  async getUserById(id) {
    if (mongoose.connection.readyState === 1) {
      try {
        const user = await User.findById(id).select('-password');
        if (user) {
          return {
            id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role === 'admin' || isConfiguredAdmin(user.email) ? 'admin' : 'user'
          };
        }
      } catch (err) {
        // Not valid ObjectId
      }
    }

    const user = mockUsersStore.find((u) => u.id === id);
    if (user) {
      return {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role === 'admin' || isConfiguredAdmin(user.email) ? 'admin' : 'user'
      };
    }

    return null;
  }
}

module.exports = new AuthService();
