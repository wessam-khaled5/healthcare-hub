import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { User, Mail, Phone, Stethoscope, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { fetchDoctorProfile, fetchSpecialties, updateDoctorProfile } from "@/services/api";
import { useAuth } from "@/context/AuthContext";

export default function DoctorProfile() {
  const [profile, setProfile] = useState(null);
  const [specialties, setSpecialties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [formData, setFormData] = useState({ specialtyId: "", bio: "", phone: "" });
  const { user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [specRes, profRes] = await Promise.all([
          fetchSpecialties(),
          fetchDoctorProfile(),
        ]);

        setSpecialties(specRes || []);
        setProfile(profRes);
        setFormData({
          specialtyId: profRes?.specialtyId?._id || "",
          bio: profRes?.bio || "",
          phone: profRes?.phone || ""
        });
      } catch (err) {
        toast.error("Failed to sync with MongoDB");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      await updateDoctorProfile(formData);
      toast.success("Profile updated in MongoDB successfully!");
    } catch (err) {
      toast.error(err?.message || "Update failed. Check your connection.");
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-emerald-600" size={50} /></div>;

  return (
    <div className="p-10 max-w-6xl mx-auto space-y-10 animate-in fade-in duration-700 text-left">
      <div className="flex items-center gap-8">
        <div className="w-24 h-24 bg-emerald-500 rounded-[2rem] flex items-center justify-center text-white text-4xl font-black shadow-xl">
          {(profile?.userId?.name || user?.name || "D").charAt(0)}
        </div>
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Dr. {profile?.userId?.name || user?.name}</h1>
          <p className="text-emerald-600 font-bold flex items-center gap-2 italic">
            <Stethoscope size={20} /> {profile?.specialtyId?.name || "Specialty not set"}
          </p>
        </div>
      </div>

      <form onSubmit={handleUpdate} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-none shadow-2xl rounded-[3rem] bg-white border-[8px] border-[#1a3a3a]">
          <CardContent className="p-10 space-y-8">
            <h3 className="text-2xl font-black text-slate-800 border-b pb-4 flex items-center gap-3">
              <User className="text-emerald-500" /> Professional Bio
            </h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Medical Specialty</label>
                <select 
                  className="w-full p-4 rounded-2xl border-2 border-slate-100 bg-slate-50 focus:border-emerald-500 outline-none transition-all font-bold text-slate-700"
                  value={formData.specialtyId}
                  onChange={(e) => setFormData({...formData, specialtyId: e.target.value})}
                  required
                >
                  <option value="">Select Specialty...</option>
                  {specialties.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Biography</label>
                <textarea 
                  rows="6" 
                  className="w-full p-5 rounded-3xl border-2 border-slate-100 bg-slate-50 focus:border-emerald-500 outline-none transition-all font-medium text-slate-600"
                  value={formData.bio}
                  onChange={(e) => setFormData({...formData, bio: e.target.value})}
                  placeholder="Tell patients about your clinical experience..."
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-8">
          <Card className="border-none shadow-xl rounded-[2.5rem] bg-white">
            <CardContent className="p-8 space-y-6">
              <h3 className="text-xl font-black text-slate-800 border-b pb-4 flex items-center gap-3">
                <Phone className="text-emerald-500" size={20}/> Contact Detail
              </h3>
              <div className="space-y-4">
                <input 
                  type="text" 
                  className="w-full p-4 rounded-2xl border-2 border-slate-100 outline-none focus:border-emerald-500 font-bold"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  placeholder="Phone Number"
                />
                <div className="p-4 bg-emerald-50/50 rounded-2xl text-emerald-700 flex items-center gap-3 font-bold text-sm">
                  <Mail size={18}/> {profile?.userId?.email}
                </div>
              </div>
            </CardContent>
          </Card>

          <button 
            type="submit" 
            disabled={isUpdating}
            className="w-full h-[70px] bg-emerald-500 hover:bg-emerald-600 text-white rounded-[2rem] font-black text-xl shadow-2xl shadow-emerald-500/20 transition-all active:scale-95 flex items-center justify-center gap-3"
          >
            {isUpdating ? <Loader2 className="animate-spin" /> : <Save size={24}/>}
            SAVE PROFILE
          </button>
        </div>
      </form>
    </div>
  );
}