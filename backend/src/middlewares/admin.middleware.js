const requireAdmin = (req, res, next) => {
  const configuredAdminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const requestEmail = (req.user?.email || '').trim().toLowerCase();

  if (req.user?.role === 'admin' || (configuredAdminEmail && requestEmail === configuredAdminEmail)) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: 'Bạn không có quyền truy cập khu vực quản trị.'
  });
};

module.exports = {
  requireAdmin
};
