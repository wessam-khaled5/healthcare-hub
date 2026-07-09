import { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Clock, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function DoctorDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const userName = user?.name || localStorage.getItem("userName") || "Doctor";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        
        const res = await axios.get("http://localhost:3000/api/doctors/dashboard", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(res.data);
      } catch (err) {
        console.error("MongoDB Sync Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="flex h-full items-center justify-center p-20"><Loader2 className="animate-spin text-emerald-600" size={50} /></div>;

  return (
    <div className="space-y-8 md:space-y-10 animate-in fade-in duration-700 text-left font-sans">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1a4d4d] via-[#1a4d4d] to-emerald-700 p-8 md:p-10 text-white shadow-2xl border-[6px] border-[#1a3a3a]">
        <div className="relative z-10 space-y-3">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-400">Doctor Overview</p>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Welcome back, Dr. {userName} </h1>
          <p className="max-w-xl text-white/80 text-sm md:text-base font-medium italic">
            {data?.hasSpecialty ? "Track your schedule, manage upcoming appointments, and keep an eye on your clinic performance." : "Please update your profile to set your specialty."}
          </p>
        </div>
      </div>

    
      <div className="grid gap-4 md:gap-6 md:grid-cols-4">
        <StatCard icon={<Calendar className="h-6 w-6 text-emerald-600" />} label="Total Appointments" value={data?.stats?.total || 0} />
        <StatCard icon={<Clock className="h-6 w-6 text-amber-500" />} label="Upcoming" value={data?.stats?.pending || 0} />
        <StatCard icon={<CheckCircle className="h-6 w-6 text-emerald-500" />} label="Completed" value={data?.stats?.completed || 0} />
        <StatCard icon={<XCircle className="h-6 w-6 text-rose-500" />} label="Cancelled" value={data?.stats?.cancelled || 0} />
      </div>

      <div className="space-y-4">
        <h2 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight">Recent appointments</h2>
        <div className="grid grid-cols-1 gap-4">
          {!data?.recentAppointments || data.recentAppointments.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center">
              <p className="text-sm font-bold text-slate-400 italic">No recent bookings found in MongoDB.</p>
            </div>
          ) : (
            data.recentAppointments.map((appt) => (
              <Card key={appt._id} className="border-none shadow-sm hover:shadow-lg transition-all rounded-2xl bg-white border-l-8 border-emerald-500">
                <CardContent className="flex items-center justify-between gap-4 p-5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 font-black italic">
                      {appt.patientId?.name?.charAt(0) || "P"}
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-800">{appt.patientId?.name || "Patient"}</p>
                      <p className="text-xs text-slate-400 font-bold">{new Date(appt.date).toDateString()} • {appt.time}</p>
                    </div>
                  </div>
                  <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest status-${appt.status}`}>
                    {appt.status}
                  </span>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <Card className="border-2 border-emerald-50 bg-white shadow-sm hover:shadow-md transition-all rounded-[1.5rem] group">
      <CardContent className="flex items-center gap-4 p-5 text-left">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 group-hover:bg-emerald-50">
          {icon}
        </div>
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 leading-tight">{label}</p>
          <p className="text-3xl font-black text-slate-800 tracking-tighter">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}