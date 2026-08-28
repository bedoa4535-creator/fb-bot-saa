require("dotenv").config();
const express = require("express");
const session = require("express-session");
const path = require("path");

const adminRoutes = require("./routes/admin");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET || "change_this_secret",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 }
  })
);

app.get("/", (req, res) => {
  res.send(`
    <div style="font-family: sans-serif; text-align:center; margin-top:100px; direction:rtl;">
      <h1>منصة الرد التلقائي على كومنتات فيسبوك</h1>
      <p>صفحة تسجيل دخول العملاء هتتضاف في المرحلة الجاية 🚧</p>
      <p><a href="/admin/login">دخول الأدمن</a></p>
    </div>
  `);
});

app.use("/admin", adminRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 السيرفر شغال على http://localhost:${PORT}`);
});
