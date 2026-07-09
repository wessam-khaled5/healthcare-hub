// Role-Based Access Control (RBAC) middleware.
// Accepts one or many roles: roleMiddleware("admin") or roleMiddleware("admin", "doctor").
// Must run AFTER authMiddleware, which sets req.user = { id, role }.
export const roleMiddleware = (...roles) => {
  const allowedRoles = roles.flat();

  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied. Insufficient permissions." });
    }

    next();
  };
};
