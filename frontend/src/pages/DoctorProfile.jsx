import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchDoctorById } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getDoctorName, getDoctorEmail, getSpecialtyName } from '@/lib/dataUtils';
import { UserCircle, Phone, Mail, Clock, ArrowRight, ArrowLeft } from 'lucide-react';

export default function DoctorProfile() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);

  useEffect(() => {
    if (id) fetchDoctorById(id).then((d) => setDoctor(d || null));
  }, [id]);

  if (!doctor) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="h-16 w-16 rounded-2xl bg-muted animate-pulse" />
        <p className="mt-4 text-muted-foreground">Loading...</p>
      </div>
    );
  }

  const availability = doctor.availabilities || [];

  return (
    <div className="space-y-8">
      <Button asChild variant="ghost" size="sm" className="font-medium -ml-2">
        <Link to="/doctors">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Doctors
        </Link>
      </Button>

      <div className="grid gap-8 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-0 shadow-xl shadow-black/5 overflow-hidden">
          <CardContent className="p-8">
            <div className="flex flex-col sm:flex-row items-start gap-6">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5">
                <UserCircle className="h-14 w-14 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold text-foreground">{getDoctorName(doctor)}</h1>
                <Badge variant="secondary" className="mt-2 font-medium">{getSpecialtyName(doctor)}</Badge>
                <p className="mt-4 text-muted-foreground leading-relaxed">{doctor.bio || 'Experienced healthcare professional.'}</p>
                <div className="mt-6 flex flex-col gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-primary" /> {doctor.phone || '—'}
                  </span>
                  <span className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-primary" /> {getDoctorEmail(doctor)}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-8">
              <Button asChild size="lg" className="font-semibold shadow-md shadow-primary/20">
                <Link to={`/doctors/${doctor._id}/book`}>
                  Book Appointment <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-xl shadow-black/5 h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5 text-primary" /> Weekly Schedule
            </CardTitle>
          </CardHeader>
          <CardContent>
            {availability.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4">No schedule set</p>
            ) : (
              <div className="space-y-3">
                {availability.map((slot) => (
                  <div
                    key={slot._id}
                    className="flex items-center justify-between rounded-xl bg-muted/50 px-4 py-3 text-sm"
                  >
                    <span className="font-semibold text-foreground">{slot.day}</span>
                    <span className="text-muted-foreground font-medium">
                      {slot.startTime} – {slot.endTime}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
