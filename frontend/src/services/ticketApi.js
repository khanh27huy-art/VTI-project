const API_URL = "http://localhost:3000/api";
const ROUTE_PRICES_STORAGE_KEY = 'skycheck_route_prices';

// API Đăng ký tài khoản
export const registerUser = async (userData) => {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(userData)
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Đăng ký thất bại');
  }
  return data;
};

// API Đăng nhập tài khoản
export const loginUser = async (credentials) => {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(credentials)
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Đăng nhập thất bại');
  }
  return data;
};

// API Lấy thông tin cá nhân hiện tại từ JWT Token
export const getCurrentUser = async (token) => {
  const response = await fetch(`${API_URL}/auth/me`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Xác thực tài khoản thất bại');
  }
  return data;
};

// API Tra cứu vé
export const checkTicket = async (
  bookingCode,
  fullName
) => {
  const params = new URLSearchParams({
    bookingCode,
    fullName
  });

  const response = await fetch(
    `${API_URL}/tickets/check?${params}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message);
  }

  return data;
};

export const getRoutePrice = async (departureCity, arrivalCity) => {
  const params = new URLSearchParams({ departureCity, arrivalCity });
  const response = await fetch(`${API_URL}/tickets/route-price?${params}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Không thể lấy giá tuyến bay');
  }

  if (Number(data.data?.price || 0) > 0) {
    return data;
  }

  try {
    const savedPrices = JSON.parse(localStorage.getItem(ROUTE_PRICES_STORAGE_KEY)) || {};
    const routeKey = `${departureCity}__${arrivalCity}`;
    const savedPrice = Number(savedPrices[routeKey]);
    if (savedPrice > 0) {
      return {
        ...data,
        data: { ...data.data, price: savedPrice }
      };
    }
  } catch {
    // Dùng giá từ backend nếu localStorage không đọc được.
  }

  return data;
};

export const fetchTickets = async () => {
  const token = localStorage.getItem('skycheck_token');
  const response = await fetch(`${API_URL}/tickets`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message);
  }
  return data;
};

export const createTicket = async (ticketData) => {
  const response = await fetch(`${API_URL}/tickets`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(ticketData)
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message);
  }
  return data;
};

export const createRouteTicket = async (routeData) => {
  const token = localStorage.getItem('skycheck_token');
  const response = await fetch(`${API_URL}/tickets/route`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(routeData)
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Không thể tạo tuyến bay');
  }
  return data;
};

export const updateTicket = async (ticketId, ticketData) => {
  const token = localStorage.getItem('skycheck_token');
  const response = await fetch(`${API_URL}/tickets/${ticketId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(ticketData)
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Cập nhật vé thất bại');
  }
  return data;
};

export default {
  registerUser,
  loginUser,
  getCurrentUser,
  checkTicket,
  getRoutePrice,
  fetchTickets,
  createTicket,
  createRouteTicket,
  updateTicket
};
