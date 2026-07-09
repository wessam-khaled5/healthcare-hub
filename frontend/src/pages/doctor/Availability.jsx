import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Trash2, Plus, Clock, Calendar as CalIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createAvailability, deleteAvailability, fetchMyAvailability } from "@/services/api";

export default function Availability() {
  const [availabilities, setAvailabilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({ day: "Monday", startTime: "", endTime: "" });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await fetchMyAvailability();
      setAvailabilities(res || []);
    } catch (err) { toast.error("Failed to load schedule from MongoDB"); }
    finally { setLoading(false); }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await createAvailability(formData);
      setAvailabilities([...availabilities, res]);
      toast.success("Schedule successfully saved to MongoDB");
      setFormData({ ...formData, startTime: "", endTime: "" });
    } catch (err) { toast.error(err?.message || "Failed to save slot. Check your role."); }
    finally { setIsSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAvailability(id);
      setAvailabilities(availabilities.filter(a => a._id !== id));
      toast.success("Slot removed from database");
    } catch (err) { toast.error("Delete failed"); }
  };

  if (loading) return <div className="p-20 flex justify-center"><Loader2 className="animate-spin text-emerald-600" size={40} /></div>;

  return (
    <div className="p-8 space-y-10 animate-in slide-in-from-bottom-4 duration-700 text-left">
      <header>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Manage Availability</h1>
        <p className="text-slate-500 text-lg">Define your working hours for patient bookings.</p>
      </header>

      <Card className="border-none shadow-2xl bg-white/70 backdrop-blur-xl rounded-[2.5rem] border-[8px] border-[#1a3a3a]">
        <CardContent className="p-8">
          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase ml-1 tracking-widest">Select Day</label>
              <select className="w-full p-4 rounded-2xl border-2 border-slate-100 bg-white outline-none focus:border-emerald-500 transition-all appearance-none" value={formData.day} onChange={e => setFormData({...formData, day: e.target.value})}>
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase ml-1 tracking-widest">Start Time</label>
              <input type="time" className="w-full p-4 rounded-2xl border-2 border-slate-100 focus:border-emerald-500 outline-none transition-all" value={formData.startTime} onChange={e => setFormData({...formData, startTime: e.target.value})} required />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase ml-1 tracking-widest">End Time</label>
              <input type="time" className="w-full p-4 rounded-2xl border-2 border-slate-100 focus:border-emerald-500 outline-none transition-all" value={formData.endTime} onChange={e => setFormData({...formData, endTime: e.target.value})} required />
            </div>
            <button disabled={isSaving} className="h-[60px] bg-[#10b981] text-white rounded-2xl font-black shadow-lg hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 active:scale-95">
              {isSaving ? <Loader2 className="animate-spin" /> : <Plus size={22} />} SAVE SLOT
            </button>
          </form>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {availabilities.map(slot => (
          <Card key={slot._id} className="border-none shadow-lg rounded-[2rem] bg-white group hover:shadow-xl transition-all">
            <div className="bg-emerald-50/50 p-5 flex justify-between items-center rounded-t-[2rem]">
              <span className="flex items-center gap-2 text-emerald-700 font-black"><CalIcon size={18}/> {slot.day}</span>
              <button onClick={() => handleDelete(slot._id)} className="p-2 text-slate-300 hover:text-rose-500 rounded-xl transition-all"><Trash2 size={18}/></button>
            </div>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-4 bg-emerald-100 rounded-2xl text-emerald-600"><Clock size={28}/></div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Working Hours</p>
                <p className="text-xl font-black text-slate-800">{slot.startTime} - {slot.endTime}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}