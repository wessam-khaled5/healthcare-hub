import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { fetchDoctorById, bookAppointment } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { format, getDay } from 'date-fns';
import { getDoctorName, getSpecialtyName } from '@/lib/dataUtils';
import { CalendarIcon, ArrowLeft, Clock, UserCircle, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const dayIndexToName = {
  0: 'Sunday', 1: 'Monday', 2: 'Tuesday', 3: 'Wednesday',
  4: 'Thursday', 5: 'Friday', 6: 'Saturday',
};

function generateTimeSlots(start, end) {
  const slots = [];
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  let current = sh * 60 + sm;
  const endMin = eh * 60 + em;
  while (current < endMin) {
    const h = Math.floor(current / 60);
    const m = current % 60;
    slots.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
    current += 30;
  }
  return slots;
}

export default function BookAppointmentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [doctor, setDoctor] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [date, setDate] = useState(undefined);
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchDoctorById(id).then((d) => {
        setDoctor(d || null);
        setAvailability(d?.availabilities || []);
      });
    }
  }, [id]);

  const availableDays = availability.map((a) => a.day);

  const isDateAvailable = (d) => {
    const dayName = dayIndexToName[getDay(d)];
    return availableDays.includes(dayName) && d >= new Date(new Date().setHours(0, 0, 0, 0));
  };

  const selectedDaySlots = date
    ? availability
        .filter((a) => a.day === dayIndexToName[getDay(date)])
        .flatMap((a) => generateTimeSlots(a.startTime, a.endTime))
    : [];

  const handleBook = async () => {
    if (!date || !time || !id) return;
    setLoading(true);
    try {
      await bookAppointment({
        doctorId: id,
        date: format(date, 'yyyy-MM-dd'),
        time,
        notes,
      });
      toast({ title: 'Appointment Booked!', description: `Scheduled for ${format(date, 'MMM dd, yyyy')} at ${time}` });
      navigate('/appointments');
    } catch (e) {
      toast({ title: 'Error', description: e?.message || 'Failed to book appointment', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  if (!doctor) {
    return <p className="py-16 text-center text-muted-foreground">Loading...</p>;
  }

  return (
    <div className="space-y-8">
      <Button asChild variant="ghost" size="sm" className="font-medium -ml-2">
        <Link to={`/doctors/${id}`}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Profile
        </Link>
      </Button>

      <div>
        <h1 className="text-2xl font-bold text-foreground">Book Appointment</h1>
        <p className="text-muted-foreground mt-1">Select a date and time slot</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
              <UserCircle className="h-8 w-8 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-foreground">{getDoctorName(doctor)}</p>
              <Badge variant="secondary" className="text-xs">{getSpecialtyName(doctor)}</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Date picker */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Select Date & Time</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn('w-full justify-start text-left font-normal', !date && 'text-muted-foreground')}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, 'PPP') : 'Pick a date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(d) => { setDate(d); setTime(''); }}
                  disabled={(d) => !isDateAvailable(d)}
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>

            {date && selectedDaySlots.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-medium text-foreground">Available Slots</p>
                <div className="flex flex-wrap gap-2">
                  {selectedDaySlots.map((slot) => (
                    <Button
                      key={slot}
                      variant={time === slot ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTime(slot)}
                      className="min-w-[80px]"
                    >
                      <Clock className="mr-1 h-3.5 w-3.5" />
                      {slot}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="mb-2 text-sm font-medium text-foreground">Notes (optional)</p>
              <Textarea
                placeholder="Describe your symptoms or reason for visit..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>

            <Button
              onClick={handleBook}
              disabled={!date || !time || loading}
              className="w-full"
              size="lg"
            >
              {loading ? 'Booking...' : (
                <>
                  <Check className="mr-2 h-4 w-4" /> Confirm Booking
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
