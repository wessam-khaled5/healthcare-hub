
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import User from './Databases/models/User.js';
import Doctor from './Databases/models/Doctor.js';
import Specialty from './Databases/models/Specialty.js';
import Availability from './Databases/models/Availability.js';

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/Medical_db";

async function seed() {
  try {
    await mongoose.connect(uri);
    console.log("Connected to database");


    let specialties = await Specialty.find();
    if (specialties.length === 0) {
      specialties = await Specialty.insertMany([
      { name: "Cardiology", description: "Heart and cardiovascular system" },
      { name: "Dermatology", description: "Skin conditions" },
      { name: "Neurology", description: "Brain and nervous system" },
      { name: "Orthopedics", description: "Bones and joints" },
      { name: "Pediatrics", description: "Children healthcare" },
      { name: "Ophthalmology", description: "Eye care" },
    ]);
      console.log("Specialties created:", specialties.length);
    } else {
      console.log("Specialties already exist:", specialties.length);
    }

   
    const hashedPass = await bcrypt.hash("doctor123", 8);
    const doctorsData = [
      { name: "Dr. Ahmed Hassan", email: "ahmed@clinic.com", specialty: "Cardiology", bio: "Expert cardiologist with 15 years experience.", phone: "+20 100 123 4567" },
      { name: "Dr. Sara Mohamed", email: "sara@clinic.com", specialty: "Dermatology", bio: "Board-certified dermatologist.", phone: "+20 100 234 5678" },
      { name: "Dr. Omar Khalil", email: "omar@clinic.com", specialty: "Neurology", bio: "Neurologist focused on migraines and epilepsy.", phone: "+20 100 345 6789" },
      { name: "Dr. Mona Ali", email: "mona@clinic.com", specialty: "Orthopedics", bio: "Orthopedic surgeon, sports injuries.", phone: "+20 100 456 7890" },
      { name: "Dr. Youssef Nabil", email: "youssef@clinic.com", specialty: "Pediatrics", bio: "Compassionate pediatrician.", phone: "+20 100 567 8901" },
      { name: "Dr. Layla Farouk", email: "layla@clinic.com", specialty: "Ophthalmology", bio: "Ophthalmologist, LASIK specialist.", phone: "+20 100 678 9012" },
    ];

    for (const d of doctorsData) {
      const spec = specialties.find((s) => s.name === d.specialty);
      const existing = await User.findOne({ email: d.email });
      if (existing) continue;

      const user = await User.create({
        name: d.name,
        email: d.email,
        password: hashedPass,
        role: "doctor",
        isApproved: true,
      });
      const doctor = await Doctor.create({
        userId: user._id,
        specialtyId: spec._id,
        bio: d.bio,
        phone: d.phone,
      });

      // Add availability
      const slots = [
        { day: "Monday", startTime: "09:00", endTime: "13:00" },
        { day: "Wednesday", startTime: "10:00", endTime: "14:00" },
        { day: "Friday", startTime: "09:00", endTime: "12:00" },
      ];
      for (const slot of slots) {
        await Availability.create({
          doctorId: doctor._id,
          day: slot.day,
          startTime: slot.startTime,
          endTime: slot.endTime,
        });
      }
    }
    console.log("Doctors and availability created");

    console.log("\n✅ Seed completed successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
}

seed();
