import jwt from "jsonwebtoken";

export const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: "Access denied. No token provided." });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "lab4key");
        req.userId = decoded.id;
        req.user = { id: decoded.id, role: decoded.role };
        req.userRole = decoded.role;
        next();
    } catch (err) {
        return res.status(401).json({ message: "Invalid token" });
    }
};


export default authMiddleware;
    