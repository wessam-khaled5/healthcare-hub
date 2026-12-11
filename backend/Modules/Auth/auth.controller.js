import User from "../../Databases/models/User.js";
import Patient from "../../Databases/models/Patient.js";
import Doctor from "../../Databases/models/Doctor.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
    try {
        const { email, password, name, role, phone } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: "User already exists" });

        const hashedPassword = await bcrypt.hash(password, 8);
        const user = new User({
            name,
            email,
            password: hashedPassword,
            role: role || 'patient',
            isApproved: role === 'patient'
        });
            await user.save();

        if (role === 'patient') {
            await Patient.create({ userId: user._id, phone: phone || '' });
        }

        if (role === 'doctor') {
            await Doctor.create({ userId: user._id, bio: '', phone: phone || '' });
        }
        res.status(201).send({ message: "User registered successfully" });
    } catch (err) {
        console.error("Registration error:", err);
        res.status(500).json({ message: err.message || "Error in registration" });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).send({ message: "User not found" });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).send({ message: "Invalid credentials" });

        if (user.isBlocked) {
            return res.status(403).json({ message: "Your account has been blocked. Contact support." });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET || "lab4key",
            { expiresIn: '1d' }
        );
        res.status(200).send({
            message: "Login successful",
            token,
            role: user.role,
            userName: user.name,
            id: user._id 
        });
    } catch (err) {
        res.status(500).json({ message: "Error in login" });
    }
};
