import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchMyAppointments, fetchDoctors } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import StatusBadge from '@/components/StatusBadge';
import { getDoctorName } from '@/lib/dataUtils';
import {
  CalendarCheck,
  Clock,
  Stethoscope,
  ArrowRight,
  Activity,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '@/context/AuthContext';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchMyAppointments(), fetchDoctors()])
      .then(([apts, docs]) => {
        setAppointments(apts || []);
        setDoctors(docs || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const upcoming = (appointments || []).filter(
    (a) => a.status !== 'cancelled' && a.status !== 'completed' && new Date(a.date) >= new Date()
  );
  const completed = (appointments || []).filter((a) => a.status === 'completed');

  const stats = [
    { label: 'Upcoming', value: upcoming.length, icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-500/10' },
    { label: 'Completed', value: completed.length, icon: Activity, color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
    { label: 'Available Doctors', value: doctors.length, icon: Stethoscope, color: 'text-primary', bg: 'bg-primary/10' },
  ];

  const firstName = user?.name?.split(' ')[0] || 'there';

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="h-56 rounded-3xl bg-gradient-to-br from-muted/60 to-muted/30 animate-pulse" />
        <div className="grid gap-6 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-muted/40 animate-pulse" />
          ))}
        </div>
        <div className="h-64 rounded-2xl bg-muted/30 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-emerald-700 p-8 md:p-10 text-white shadow-2xl shadow-primary/30">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,255,255,0.2),transparent_50%)]" />
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-emerald-400/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-5 w-5 text-amber-300" />
            <span className="text-sm font-medium text-white/90">Your Health Dashboard</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Welcome back, {firstName}</h1>
          <p className="mt-3 text-white/90 max-w-lg text-lg">
            Manage your appointments and connect with the best healthcare professionals.
          </p>
          <Button asChild variant="secondary" size="lg" className="mt-8 font-semibold shadow-lg hover:bg-white/95">
            <Link to="/doctors">
              Find a Doctor <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-6 sm:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label} className="border-0 shadow-xl shadow-black/5 overflow-hidden transition-all hover:shadow-2xl hover:-translate-y-0.5">
            <CardContent className="flex items-center gap-6 p-6">
              <div className={`flex h-16 w-16 items-center justify-center rounded-2xl ${s.bg}`}>
                <s.icon className={`h-8 w-8 ${s.color}`} />
              </div>
              <div>
                <p className="text-4xl font-bold text-foreground">{s.value}</p>
                <p className="text-sm font-medium text-muted-foreground mt-0.5">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Upcoming Appointments */}
      <Card className="border-0 shadow-xl shadow-black/5 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between pb-2 px-8 pt-8">
          <CardTitle className="text-xl font-semibold">Upcoming Appointments</CardTitle>
          <Button asChild variant="ghost" size="sm" className="font-medium">
            <Link to="/appointments">View All</Link>
          </Button>
        </CardHeader>
        <CardContent className="px-8 pb-8">
          {upcoming.length === 0 ? (
            <div className="py-16 text-center rounded-2xl border-2 border-dashed border-muted-foreground/20 bg-muted/20">
              <CalendarCheck className="mx-auto h-14 w-14 text-muted-foreground/50" />
              <p className="mt-4 text-lg font-medium text-foreground">No upcoming appointments</p>
              <p className="text-muted-foreground mt-1">Book your first appointment today</p>
              <Button asChild variant="default" className="mt-6 font-semibold">
                <Link to="/doctors">Book Appointment</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {upcoming.slice(0, 3).map((appt) => (
                <div
                  key={appt._id}
                  className="flex items-center justify-between rounded-2xl border border-border/80 p-5 transition-all hover:bg-muted/30 hover:border-primary/30"
                >
                  <div className="flex items-center gap-5">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                      <Stethoscope className="h-7 w-7 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-lg">
                        {getDoctorName(appt.doctorId)}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        <span className="flex items-center gap-2">
                          <CalendarCheck className="h-4 w-4" />
                          {format(new Date(appt.date), 'EEEE, MMM dd, yyyy')}
                        </span>
                        <span className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          {appt.time}
                        </span>
                      </div>
                    </div>
                  </div>
                  <StatusBadge status={appt.status} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
