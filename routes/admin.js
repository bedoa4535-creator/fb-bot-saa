const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../models/db");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/login", (req, res) => {
  res.render("admin-login", { error: null });
});

router.post("/login", (req, res) => {
  const { username, password } = req.body;
  const admin = db.getAdminByUsername(username);

  if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
    return res.render("admin-login", { error: "بيانات الدخول غير صحيحة" });
  }

  req.session.adminId = admin.id;
  res.redirect("/admin/dashboard");
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/admin/login"));
});

router.get("/dashboard", requireAdmin, (req, res) => {
  const pages = db.getAllPagesWithClients();
  res.render("admin-dashboard", { pages });
});

router.post("/pages/:id/toggle", requireAdmin, (req, res) => {
  const page = db.getPageById(Number(req.params.id));
  if (!page) return res.redirect("/admin/dashboard");

  const newStatus = page.status === "active" ? "inactive" : "active";
  db.updatePageStatus(page.id, newStatus);

  res.redirect("/admin/dashboard");
});

module.exports = router;
