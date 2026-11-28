import "./env.js"; // must be first: loads backend/.env
import express from "express";
import mysql from "mysql2/promise";
import cors from "cors";
import session from "express-session";
import { Server } from "socket.io";
import http from "http";
// your route imports
import { registerUser } from "./sign.js";
import { loginUser } from "./login.js";
import { registerAdmin, loginAdmin } from "./admin_login_regis.js";
import otpRoutes from "./otp.js";
import productRoutes from "./product.js";
import productPageRoutes from "./productpage.js";
import cartRoutes from "./cart.js";
import userRoutes from "./user.js";
import orderRoutes from "./checkout.js";
import orderAdminRoutes from "./order.js";
import orderCustomerRoutes from "./ordercustomer.js";
import trackingRoutes from "./orderdeets.js"; // 🔥 your Socket.IO init file
import profile from "./profile.js";
import createReviewRouter from "./review.js";
import AdminReviewRouter from "./adminreview.js";
import categoryRoutes from "./category.js";
import dashboarRoutes from "./dashboard.js";
import RefundRoutes from "./refund.js";
import voucherRoutes from "./voucher.js";
import createCustomerRouter from "./customer.js";
import otpResetRoutes from "./forgotpass_otp.js";
import {
  loadAuth,
  requireAdmin,
  requireUser,
  requireSelf,
  requireOwner,
  adminExcept,
} from "./auth.js";

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:3000";

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: FRONTEND_ORIGIN, credentials: true } });
app.use(cors({
  origin: FRONTEND_ORIGIN, // React app origin
  credentials: true, // important to allow cookies
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24, // 1 day
    httpOnly: true,
    sameSite: "lax",
  },
}));

app.use(loadAuth); // sets req.user / req.admin

async function init() {
  const db = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME,
  });

  console.log("Connected to database using Promise wrapper");

  app.set("db", db);

  // Ownership helpers (customers may only touch their own rows; admins bypass)
  const ownsOrder = (field, source = "params") =>
    requireOwner(db, { table: "orders", idCol: "orderID", ownerCol: "userID", field, source });
  const ownsCart = (field, source = "params") =>
    requireOwner(db, { table: "cart", idCol: "id", ownerCol: "user_id", field, source });
  const ownsReview = (field) =>
    requireOwner(db, { table: "reviews", idCol: "reviewID", ownerCol: "userID", field });

  // Admin registration: only a logged-in admin can create another admin.
  // Exception: if no admin exists yet, the first one may register (bootstrap).
  const allowAdminRegistration = async (req, res, next) => {
    if (req.admin) return next();
    try {
      const [rows] = await db.query("SELECT 1 FROM users WHERE role = 'Admin' LIMIT 1");
      if (rows.length === 0) return next();
      return res.status(403).json({ message: "Only a logged-in admin can register new admins" });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Server error" });
    }
  };

  // ----------------------
  // ACCESS RULES (run before the routers below)
  // ----------------------

  // Cart
  app.post("/api/cart/add", requireSelf("user_id", "body"));
  app.get("/api/cart/retrive-cart/:user_id", requireSelf("user_id"));
  app.put("/api/cart/update", requireUser, ownsCart("cart_id", "body"));
  app.delete("/api/cart/remove/:id", requireUser, ownsCart("id"));

  // Checkout
  app.post("/api/order/place-order", requireSelf("userID", "body"));
  app.post("/api/order/remove-purchased", requireSelf("userID", "body"));

  // Customer orders
  app.get("/api/ordercustomer/customer-orders/:userID", requireSelf("userID"));
  app.post("/api/ordercustomer/:action/:orderID", requireUser, ownsOrder("orderID"));

  // Tracking
  app.get("/api/tracking/orders/:id", requireUser, ownsOrder("id"));
  app.post("/api/tracking/orders/:id/location", requireAdmin);
  app.post("/api/tracking/orders/:id/cancel", requireUser, ownsOrder("id"));

  // Reviews (reading a product's reviews stays public)
  app.get("/api/reviews/fetch-user-reviews/:userID", requireSelf("userID"));
  app.post("/api/reviews/insert-review", requireSelf("userID", "body"), ownsOrder("orderID", "body"));
  app.put("/api/reviews/update-review/:reviewId", requireUser, ownsReview("reviewId"));
  app.delete("/api/reviews/delete-review/:reviewId", requireUser, ownsReview("reviewId"));

  // Profile / user details
  app.all("/api/profile/get/:id", requireSelf("id"));
  app.all("/api/profile/update/:id", requireSelf("id"));
  app.all("/api/profile/updatepassword/:id/password", requireSelf("id"));
  app.all("/api/profile/delete/:userID", requireSelf("userID"));
  app.all("/api/users/details/:id", requireSelf("id"));

  // Refunds
  app.post("/api/refund/refund/:orderID", requireSelf("userID", "body"), ownsOrder("orderID"));
  app.post("/api/refund/update-status/:refundID", requireAdmin);

  // Vouchers
  app.get("/api/voucher/retrieve-vouchers", requireUser);
  app.get("/api/voucher/my/:userID", requireSelf("userID"));
  app.post("/api/voucher/apply", requireSelf("userID", "body"));
  app.post("/api/voucher/claim", requireSelf("userID", "body"));
  app.post("/api/voucher/use", requireSelf("userID", "body"), ownsOrder("orderID", "body"));
  app.get("/api/voucher/retrieve-all-vouchers", requireAdmin);
  app.post("/api/voucher/insert-voucher", requireAdmin);
  app.put("/api/voucher/update-voucher/:id", requireAdmin);
  app.delete("/api/voucher/delete/:id", requireAdmin);

  // ----------------------
  // ROUTES
  // ----------------------
  app.post("/api/register", registerUser(db));
  app.post("/api/login", loginUser(db));
  app.post("/api/admin/login", loginAdmin(db));
  app.post("/api/admin/register", allowAdminRegistration, registerAdmin(db));
  app.use("/api", otpRoutes);
  app.use("/api/product", requireAdmin, productRoutes);
  app.use("/api/prodpage", productPageRoutes(db));
  app.use("/api/cart", requireUser, cartRoutes(db));
  app.use("/api/users", requireUser, userRoutes);
  app.use("/api/order", requireUser, orderRoutes(db));
  app.use("/api/admin/adminorder", requireAdmin, orderAdminRoutes(db));
  app.use("/api/ordercustomer", requireUser, orderCustomerRoutes(db));
  app.use("/api/profile", requireUser, profile(db));
  app.use("/api/tracking", requireUser, trackingRoutes(db, io));
  app.use("/api/reviews", createReviewRouter(db));
  app.use("/api/admin-review", requireAdmin, AdminReviewRouter(db));
  app.use("/api/category", adminExcept([["GET", /^\/retrieve\/?$/]]), categoryRoutes(db));
  app.use("/api/dashboard", requireAdmin, dashboarRoutes(db));
  app.use("/api/refund", requireUser, RefundRoutes(db));
  app.use("/api/customer", requireAdmin, createCustomerRouter(db));
  app.use("/api/voucher", voucherRoutes(db));
  app.use("/api/otp-res", otpResetRoutes);

  app.post("/api/logout", (req, res) => {
    req.session.destroy(err => {
      if (err) {
        console.error("Logout error:", err);
        return res.status(500).json({ message: "Failed to logout" });
      }
      res.clearCookie("connect.sid"); // clear session cookie
      res.json({ message: "Logout successful" });
    });
  });

  const PORT = process.env.PORT || 8800;
  server.listen(PORT, () => {
    console.log(`Server with Socket.IO running on port ${PORT}`);
  });
}

init().catch(err => {
  console.error("Failed to initialize server:", err);
});
