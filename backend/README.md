# Health Connect Hub - Backend

## Run the project

```bash
cd backend
npm install
npm start
```

Or from project root:

```bash
cd backend && npm install && npm start
```

## Requirements

- Node.js 18+
- MongoDB (Atlas or local)
- Environment variables (optional): copy `.env.example` to `.env` and update values

## Available API

### Auth
- `POST /api/auth/register` - Register (name, email, password, role?, phone?)
- `POST /api/auth/login` - Login (email, password)

### Doctors
- `GET /api/doctors` - List doctors (query: specialty, search)
- `GET /api/doctors/specialties` - List specialties
- `GET /api/doctors/:id` - Doctor profile + availability

### Appointments
- `POST /api/appointments/book` - Book appointment (auth) { doctorId, date, time, notes? }
- `GET /api/appointments/my-appointments` - My appointments (auth)
- `PUT /api/appointments/:id/cancel` - Cancel (auth)
- `PUT /api/appointments/:id/reschedule` - Reschedule (auth) { date, time }
- `PUT /api/appointments/:id/status` - Update status (auth) { status: 'confirmed'|'completed' }

### Patients
- `GET /api/patients/profile` - My profile (auth)
- `PUT /api/patients/profile` - Update profile (auth)

## Default port: 3000
