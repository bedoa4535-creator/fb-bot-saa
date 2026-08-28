function requireAdmin(req, res, next) {
  if (req.session && req.session.adminId) {
    return next();
  }
  return res.redirect("/admin/login");
}

function requireClient(req, res, next) {
  if (req.session && req.session.clientId) {
    return next();
  }
  return res.redirect("/");
}

module.exports = { requireAdmin, requireClient };
