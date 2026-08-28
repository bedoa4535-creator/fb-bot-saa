const bcrypt = require("bcryptjs");
const db = require("./db");

const username = process.argv[2];
const password = process.argv[3];

if (!username || !password) {
  console.log("الاستخدام: npm run seed:admin -- <username> <password>");
  process.exit(1);
}

const passwordHash = bcrypt.hashSync(password, 10);

try {
  db.insertAdmin({ username, password_hash: passwordHash });
  console.log(`✅ تم إنشاء حساب الأدمن "${username}" بنجاح`);
} catch (err) {
  if (err.message.includes("UNIQUE")) {
    console.log("⚠️ يوجد حساب بنفس اسم المستخدم بالفعل");
  } else {
    console.error("خطأ:", err.message);
  }
}
