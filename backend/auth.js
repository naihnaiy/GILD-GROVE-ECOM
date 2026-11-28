import jwt from "jsonwebtoken";

// =========================
// AUTH HELPERS / MIDDLEWARE
// =========================
// Customers are identified by their session (set at login) or by the JWT the
// frontend stores in localStorage and sends as "Authorization: Bearer <token>".
// Admins are identified by their session only.

export const getJwtSecret = () => process.env.JWT_SECRET;

const getCustomer = (req) => {
  if (req.session?.user?.id) return { id: req.session.user.id };

  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme === "Bearer" && token) {
    try {
      const payload = jwt.verify(token, getJwtSecret());
      if (payload?.id) return { id: payload.id };
    } catch {
      // invalid / expired token -> treated as not logged in
    }
  }
  return null;
};

// Attaches req.user / req.admin when present. Never rejects.
export const loadAuth = (req, _res, next) => {
  req.user = getCustomer(req);
  req.admin = req.session?.admin?.id ? req.session.admin : null;
  next();
};

export const requireAdmin = (req, res, next) => {
  if (req.admin) return next();
  return res.status(401).json({ message: "Admin login required" });
};

export const requireUser = (req, res, next) => {
  if (req.user || req.admin) return next();
  return res.status(401).json({ message: "Login required" });
};

// The :param (or body field) must be the logged-in customer's own userID.
// Admins may access any user.
export const requireSelf = (field, source = "params") => (req, res, next) => {
  if (req.admin) return next();
  if (!req.user) return res.status(401).json({ message: "Login required" });

  const value = req[source]?.[field];
  if (value !== undefined && value !== null && String(value) !== String(req.user.id)) {
    return res.status(403).json({ message: "Forbidden" });
  }
  // Fill in the user's own ID if the field was omitted from the body.
  if (source === "body" && (value === undefined || value === null)) {
    req.body[field] = req.user.id;
  }
  return next();
};

// The row identified by req[source][field] in `table` must belong to the
// logged-in customer (its `ownerCol` must equal their userID). Admins bypass.
export const requireOwner = (db, { table, idCol, ownerCol, field, source = "params" }) =>
  async (req, res, next) => {
    if (req.admin) return next();
    if (!req.user) return res.status(401).json({ message: "Login required" });

    const id = req[source]?.[field];
    if (id === undefined || id === null) return next(); // route itself validates input

    try {
      const [rows] = await db.query(
        `SELECT ${ownerCol} AS owner FROM ${table} WHERE ${idCol} = ? LIMIT 1`,
        [id]
      );
      if (rows.length === 0) return res.status(404).json({ message: "Not found" });
      if (String(rows[0].owner) !== String(req.user.id)) {
        return res.status(403).json({ message: "Forbidden" });
      }
      return next();
    } catch (err) {
      console.error("Ownership check failed:", err);
      return res.status(500).json({ message: "Server error" });
    }
  };

// Requires admin for every method except the listed public [method, path] pairs.
// Paths are compared against req.path inside the mounted router.
export const adminExcept = (publicRoutes) => (req, res, next) => {
  const isPublic = publicRoutes.some(
    ([method, re]) => req.method === method && re.test(req.path)
  );
  if (isPublic) return next();
  return requireAdmin(req, res, next);
};
