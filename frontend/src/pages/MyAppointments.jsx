import { useEffect, useMemo, useState } from 'react';
import { fetchMyAppointments, cancelAppointment, rescheduleAppointment, fetchDoctorById } from '@/services/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import StatusBadge from '@/components/StatusBadge';
import { cn } from '@/lib/utils';
import { format, getDay } from 'date-fns';
import { getDoctorName, getSpecialtyName } from '@/lib/dataUtils';
import {
  CalendarCheck,
  Clock,
  Stethoscope,
  XCircle,
  RefreshCcw,
  CalendarIcon,
  FileText,
} from 'lucide-react';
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

export default function MyAppointments() {
  const { toast } = useToast();
  const [appointments, setAppointments] = useState([]);
  const [cancelId, setCancelId] = useState(null);
  const [rescheduleId, setRescheduleId] = useState(null);
  const [newDate, setNewDate] = useState(undefined);
  const [newTime, setNewTime] = useState('');
  const [rescheduleAvailability, setRescheduleAvailability] = useState([]);
  const [rescheduleLoading, setRescheduleLoading] = useState(false);

  const load = () => fetchMyAppointments().then(setAppointments);
  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (!rescheduleId) {
      setRescheduleAvailability([]);
      setRescheduleLoading(false);
      return;
    }
    const appt = appointments.find((a) => a._id === rescheduleId);
    const doctorId = appt?.doctorId?._id || appt?.doctorId;
    if (!doctorId) {
      setRescheduleAvailability([]);
      return;
    }
    setRescheduleLoading(true);
    fetchDoctorById(doctorId)
      .then((d) => setRescheduleAvailability(d?.availabilities || []))
      .catch(() => setRescheduleAvailability([]))
      .finally(() => setRescheduleLoading(false));
  }, [rescheduleId, appointments]);

  const upcoming = appointments.filter(
    (a) => (a.status === 'pending' || a.status === 'confirmed') && new Date(a.date) >= new Date(new Date().setHours(0,0,0,0))
  );
  const past = appointments.filter(
    (a) => a.status === 'completed' || a.status === 'cancelled' || new Date(a.date) < new Date(new Date().setHours(0,0,0,0))
  );

  const handleCancel = async () => {
    if (!cancelId) return;
    try {
      await cancelAppointment(cancelId);
      toast({ title: 'Appointment cancelled' });
      setCancelId(null);
      load();
    } catch (e) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
  };

  const handleReschedule = async () => {
    if (!rescheduleId || !newDate || !newTime) return;
    try {
      await rescheduleAppointment(rescheduleId, format(newDate, 'yyyy-MM-dd'), newTime);
      toast({ title: 'Appointment rescheduled' });
      setRescheduleId(null);
      setNewDate(undefined);
      setNewTime('');
      load();
    } catch (e) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
  };

  const isRescheduleDateAvailable = (d) => {
    const dayName = dayIndexToName[getDay(d)];
    const hasDay = (rescheduleAvailability || []).some((a) => a.day === dayName);
    const today = new Date(new Date().setHours(0, 0, 0, 0));
    return hasDay && d >= today;
  };

  const rescheduleSlots = useMemo(() => {
    if (!newDate) return [];
    const dayName = dayIndexToName[getDay(newDate)];
    const slots = (rescheduleAvailability || [])
      .filter((a) => a.day === dayName)
      .flatMap((a) => generateTimeSlots(a.startTime, a.endTime));

    const today = new Date(new Date().setHours(0, 0, 0, 0));
    if (newDate >= today && newDate.toDateString() === new Date().toDateString()) {
      const now = new Date();
      const nowMins = now.getHours() * 60 + now.getMinutes();
      return slots.filter((t) => {
        const [h, m] = t.split(':').map(Number);
        return h * 60 + m > nowMins;
      });
    }
    return slots;
  }, [newDate, rescheduleAvailability]);

  const renderAppointment = (appt, showActions) => (
    <div
      key={appt._id}
      className="flex flex-col gap-3 rounded-xl border border-border p-5 transition-all hover:bg-muted/30 hover:border-primary/20 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
          <Stethoscope className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="font-medium text-foreground">{getDoctorName(appt.doctorId)}</p>
          <p className="text-xs text-muted-foreground">{getSpecialtyName(appt.doctorId)}</p>
          <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <CalendarCheck className="h-3.5 w-3.5" />
              {format(new Date(appt.date), 'MMM dd, yyyy')}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {appt.time}
            </span>
          </div>
          {appt.notes && (
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <FileText className="h-3 w-3" /> {appt.notes}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <StatusBadge status={appt.status} />
        {showActions && appt.status !== 'cancelled' && (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRescheduleId(appt._id)}
            >
              <RefreshCcw className="mr-1 h-3.5 w-3.5" /> Reschedule
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-destructive hover:text-destructive"
              onClick={() => setCancelId(appt._id)}
            >
              <XCircle className="mr-1 h-3.5 w-3.5" /> Cancel
            </Button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">My Appointments</h1>
        <p className="text-muted-foreground mt-2">View, reschedule, or cancel your appointments</p>
      </div>

      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="past">Past ({past.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming" className="mt-4">
          <Card>
            <CardContent className="p-4">
              {upcoming.length === 0 ? (
                <p className="py-8 text-center text-muted-foreground">No upcoming appointments</p>
              ) : (
                <div className="space-y-3">{upcoming.map((a) => renderAppointment(a, true))}</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="past" className="mt-4">
          <Card>
            <CardContent className="p-4">
              {past.length === 0 ? (
                <p className="py-8 text-center text-muted-foreground">No past appointments</p>
              ) : (
                <div className="space-y-3">{past.map((a) => renderAppointment(a, false))}</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Cancel Dialog */}
      <Dialog open={!!cancelId} onOpenChange={() => setCancelId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Appointment</DialogTitle>
            <DialogDescription>Are you sure you want to cancel this appointment? This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelId(null)}>Keep</Button>
            <Button variant="destructive" onClick={handleCancel}>Cancel Appointment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reschedule Dialog */}
      <Dialog open={!!rescheduleId} onOpenChange={() => { setRescheduleId(null); setNewDate(undefined); setNewTime(''); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reschedule Appointment</DialogTitle>
            <DialogDescription>Pick a new date and time from the doctor’s available schedule.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn('w-full justify-start', !newDate && 'text-muted-foreground')}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {newDate ? format(newDate, 'PPP') : 'Pick a date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={newDate}
                  onSelect={(d) => { setNewDate(d); setNewTime(''); }}
                  disabled={(d) => !isRescheduleDateAvailable(d)}
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
            {newDate && (
              <div className="flex flex-wrap gap-2">
                {rescheduleLoading ? (
                  <p className="text-sm text-muted-foreground">Loading available time slots…</p>
                ) : rescheduleSlots.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No available slots for this day.</p>
                ) : (
                  rescheduleSlots.map((t) => (
                    <Button key={t} variant={newTime === t ? 'default' : 'outline'} size="sm" onClick={() => setNewTime(t)}>
                      {t}
                    </Button>
                  ))
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setRescheduleId(null); setNewDate(undefined); setNewTime(''); }}>Cancel</Button>
            <Button disabled={!newDate || !newTime} onClick={handleReschedule}>Confirm Reschedule</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
