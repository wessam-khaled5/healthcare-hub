import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import connection from './Databases/dbConnection.js';
import authRoutes from './Modules/Auth/auth.route.js';
import appointmentRoutes from './Modules/Appointment/appointment.route.js';
import doctorRoutes from './Modules/Doctor/doctor.route.js';
import patientRoutes from './Modules/Patient/patient.route.js';
import adminRoutes from './Modules/Admin/admin.routes.js';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Health Connect Hub API - Server is running!');
});

app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/patients', patientRoutes);
app.use("/api/admin", adminRoutes);

connection().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error('Failed to start server:', err);
});
