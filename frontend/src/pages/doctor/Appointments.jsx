import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Check, X, Clock, User, Loader2, FileText, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { fetchDoctorAppointments, updateAppointmentStatus } from "@/services/api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notesId, setNotesId] = useState(null);
  const [notesText, setNotesText] = useState("");

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await fetchDoctorAppointments();
      setAppointments(res || []);
    } catch (err) { toast.error("Failed to sync with MongoDB"); }
    finally { setLoading(false); }
  };

  const updateStatus = async (id, status, notes) => {
    try {
      await updateAppointmentStatus(id, status, notes);
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, status } : a));
      toast.success(`Appointment marked as ${status}`);
    } catch (err) { toast.error(err?.message || "Internal Server Error (500). Please check Patient data."); }
  };

  if (loading) return <div className="p-20 flex justify-center"><Loader2 className="animate-spin text-emerald-600" size={40} /></div>;

  const today = new Date(new Date().setHours(0, 0, 0, 0));
  const upcoming = appointments.filter(
    (a) => a.status !== "cancelled" && a.status !== "completed" && new Date(a.date) >= today
  );
  const past = appointments.filter((a) => !upcoming.includes(a));

  const openNotes = (appt) => {
    setNotesId(appt._id);
    setNotesText(appt.doctorNotes || appt.notes || "");
  };

  const saveNotes = async () => {
    if (!notesId) return;
    const appt = appointments.find((a) => a._id === notesId);
    if (!appt) return;
    await updateStatus(notesId, appt.status, notesText.trim() || undefined);
    setNotesId(null);
    setNotesText("");
  };

  const renderCard = (appt) => (
    <Card key={appt._id} className="border-none shadow-xl rounded-[2.5rem] bg-white hover:shadow-2xl transition-all duration-300">
      <CardContent className="p-8 space-y-6">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-emerald-50 rounded-[1.5rem] text-emerald-600"><User size={28} /></div>
            <div>
              <h3 className="text-xl font-black text-slate-800 tracking-tight">{appt.patientId?.name || "Anonymous Patient"}</h3>
              <div className="text-slate-400 font-bold flex items-center gap-2">
                <Clock size={16} /> {new Date(appt.date).toLocaleDateString()} • {appt.time}
              </div>
            </div>
          </div>
          <span className={`status-${appt.status} px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest`}>
            {appt.status}
          </span>
        </div>

        {(appt.notes || appt.doctorNotes) && (
          <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 text-slate-600">
            <FileText className="mt-0.5 h-5 w-5 text-emerald-600" />
            <p className="text-sm font-medium">{appt.doctorNotes || appt.notes}</p>
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          {appt.status === "pending" && (
            <>
              <button
                onClick={() => updateStatus(appt._id, "confirmed")}
                className="flex-1 min-w-[180px] bg-emerald-500 hover:bg-emerald-600 text-white py-4 rounded-[1.25rem] font-black flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95"
              >
                <Check size={20} /> APPROVE
              </button>
              <button
                onClick={() => updateStatus(appt._id, "cancelled")}
                className="flex-1 min-w-[180px] bg-rose-500 hover:bg-rose-600 text-white py-4 rounded-[1.25rem] font-black flex items-center justify-center gap-2 shadow-lg shadow-rose-500/20 active:scale-95"
              >
                <X size={20} /> REJECT
              </button>
            </>
          )}

          {appt.status === "confirmed" && (
            <button
              onClick={() => updateStatus(appt._id, "completed")}
              className="flex-1 min-w-[180px] bg-slate-900 hover:bg-slate-800 text-white py-4 rounded-[1.25rem] font-black flex items-center justify-center gap-2 shadow-lg active:scale-95"
            >
              <CheckCircle2 size={20} /> MARK COMPLETED
            </button>
          )}

          <button
            onClick={() => openNotes(appt)}
            className="flex-1 min-w-[180px] bg-emerald-900/10 hover:bg-emerald-900/15 text-emerald-800 py-4 rounded-[1.25rem] font-black flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <FileText size={20} /> NOTES
          </button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 text-left">
      <header>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Patient Requests</h1>
        <p className="text-slate-500 text-lg">Real-time appointments from MongoDB.</p>
      </header>

      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="past">Past ({past.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="mt-6">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {upcoming.length === 0 ? (
              <p className="col-span-full py-20 text-center text-slate-400 font-bold text-xl border-4 border-dashed rounded-[3rem]">
                No upcoming appointments.
              </p>
            ) : (
              upcoming.map(renderCard)
            )}
          </div>
        </TabsContent>

        <TabsContent value="past" className="mt-6">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {past.length === 0 ? (
              <p className="col-span-full py-20 text-center text-slate-400 font-bold text-xl border-4 border-dashed rounded-[3rem]">
                No past appointments.
              </p>
            ) : (
              past.map(renderCard)
            )}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog
        open={!!notesId}
        onOpenChange={(open) => {
          if (!open) {
            setNotesId(null);
            setNotesText("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Appointment notes</DialogTitle>
            <DialogDescription>Add notes for this appointment (optional).</DialogDescription>
          </DialogHeader>
          <Textarea
            value={notesText}
            onChange={(e) => setNotesText(e.target.value)}
            rows={4}
            placeholder="E.g. symptoms summary, follow-up instructions…"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => { setNotesId(null); setNotesText(""); }}>Cancel</Button>
            <Button onClick={saveNotes}>Save Notes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}