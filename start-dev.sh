#!/usr/bin/env bash
# Health Connect Hub — one command: Mongo + Backend + Frontend
# Usage:  ./start-dev.sh
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
API_PORT=3001
WEB_PORT=8080
DBPATH="$ROOT/.mongodb-data-run"
MONGO_PORT=""

mkdir -p "$DBPATH"

# Ensure backend/.env exists
if [[ ! -f "$ROOT/backend/.env" ]]; then
  cp "$ROOT/backend/.env.example" "$ROOT/backend/.env"
  echo "==> Created backend/.env from .env.example"
fi

port_open() {
  (echo >/dev/tcp/127.0.0.1/"$1") >/dev/null 2>&1
}

# Prefer an already-running local mongo, otherwise start one
for p in 27021 27022 27019 27017; do
  if port_open "$p"; then
    MONGO_PORT=$p
    echo "==> MongoDB already on :${MONGO_PORT}"
    break
  fi
done

if [[ -z "${MONGO_PORT}" ]]; then
  for p in 27021 27022 27023; do
    if mongod --dbpath "$DBPATH" \
      --bind_ip 127.0.0.1 --port "$p" \
      --nounixsocket \
      --fork --logpath "$ROOT/.mongodb-run.log" 2>/dev/null; then
      sleep 1
      if port_open "$p"; then
        MONGO_PORT=$p
        echo "==> Started MongoDB on :${MONGO_PORT}"
        break
      fi
    fi
  done
fi

if [[ -z "${MONGO_PORT}" ]]; then
  echo "ERROR: Could not start or find MongoDB. Is 'mongod' installed?"
  exit 1
fi

sed -i "s|^PORT=.*|PORT=${API_PORT}|" "$ROOT/backend/.env"
sed -i "s|^MONGODB_URI=.*|MONGODB_URI=mongodb://127.0.0.1:${MONGO_PORT}/Medical_db|" "$ROOT/backend/.env"

echo "==> Ensuring demo users..."
cd "$ROOT/backend"
node --input-type=module <<'EOF'
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import User from './Databases/models/User.js';
import Patient from './Databases/models/Patient.js';
import Doctor from './Databases/models/Doctor.js';
import Specialty from './Databases/models/Specialty.js';

await mongoose.connect(process.env.MONGODB_URI);
let specs = await Specialty.find();
if (!specs.length) {
  specs = await Specialty.insertMany([
    { name: 'Cardiology', description: 'Heart' },
    { name: 'Dermatology', description: 'Skin' },
    { name: 'Pediatrics', description: 'Children' },
  ]);
}
async function ensure({ name, email, password, role, specialty }) {
  let u = await User.findOne({ email });
  const hashed = await bcrypt.hash(password, 8);
  if (u) {
    u.password = hashed;
    u.isApproved = true;
    u.isBlocked = false;
    await u.save();
    return;
  }
  u = await User.create({ name, email, password: hashed, role, isApproved: true });
  if (role === 'patient') await Patient.create({ userId: u._id });
  if (role === 'doctor') {
    const spec = specs.find((s) => s.name === specialty) || specs[0];
    await Doctor.create({ userId: u._id, specialtyId: spec._id, bio: 'Demo doctor', phone: '' });
  }
}
await ensure({ name: 'Wessam Khaled', email: 'wessam12@gmail.com', password: '123456', role: 'patient' });
await ensure({ name: 'admin', email: 'admin@email.com', password: '123456', role: 'admin' });
await ensure({ name: 'Dr. Ahmed Hassan', email: 'ahmed@clinic.com', password: 'doctor123', role: 'doctor', specialty: 'Cardiology' });
await mongoose.disconnect();
console.log('Demo users ready');
EOF

echo "==> Starting backend on :${API_PORT}"
cd "$ROOT/backend"
node server.js &
BACKEND_PID=$!

cleanup() { kill "$BACKEND_PID" "${FRONTEND_PID:-}" 2>/dev/null || true; }
trap cleanup EXIT INT TERM

for _ in $(seq 1 30); do
  if curl -sf "http://127.0.0.1:${API_PORT}/" >/dev/null 2>&1; then
    echo "Backend OK -> http://localhost:${API_PORT}"
    break
  fi
  sleep 0.4
done

echo "==> Starting frontend on :${WEB_PORT}"
cd "$ROOT/frontend"
npm run dev &
FRONTEND_PID=$!

for _ in $(seq 1 30); do
  if curl -sf "http://127.0.0.1:${WEB_PORT}/" >/dev/null 2>&1; then
    echo "Frontend OK -> http://localhost:${WEB_PORT}"
    break
  fi
  sleep 0.4
done

echo ""
echo "========================================"
echo "  Site:   http://localhost:${WEB_PORT}"
echo "  API:    http://localhost:${API_PORT}"
echo "  Mongo:  127.0.0.1:${MONGO_PORT}/Medical_db"
echo "----------------------------------------"
echo "  Patient: wessam12@gmail.com / 123456"
echo "  Admin:   admin@email.com / 123456"
echo "  Doctor:  ahmed@clinic.com / doctor123"
echo "========================================"
echo "Ctrl+C stops frontend + backend (Mongo stays up)."
wait
