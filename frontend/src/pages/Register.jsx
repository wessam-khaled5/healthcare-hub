import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { register as registerApi } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Stethoscope, Mail, Lock, User, Phone, Loader2, UserCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";


const schema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
    phone: z.string().optional(),
    role: z.enum(["patient", "doctor"]),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export default function Register() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: "patient" },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await registerApi({
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role,
        phone: data.phone,
      });

    
      toast({
        title: "Account created successfully!",
        description: "Please sign in with your new credentials.",
        className: "bg-emerald-500 text-white border-none"
      });

     
      navigate("/login");

    } catch (err) {
      toast({
        title: "Registration failed",
        description: err?.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1a3a3a] p-4 py-12 font-sans relative overflow-hidden">
      
      <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-500/10 rounded-full blur-[120px]" />
      
      <Card className="w-full max-w-lg shadow-2xl border-none rounded-[3rem] bg-white/95 backdrop-blur-sm relative z-10 overflow-hidden">
        <CardHeader className="space-y-2 text-center pb-2 pt-10">
          <div className="flex justify-center mb-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500 shadow-xl shadow-emerald-500/30">
              <Stethoscope className="h-9 w-9 text-white" />
            </div>
          </div>
          <CardTitle className="text-3xl font-black text-slate-800 tracking-tight">Create Account</CardTitle>
          <CardDescription className="text-slate-500 font-medium italic">
            Join Health Connect as a Doctor or Patient
          </CardDescription>
        </CardHeader>

        <CardContent className="p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Full Name */}
              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-500" />
                  <Input placeholder="John Doe" className="pl-12 h-14 rounded-2xl border-2 border-slate-100 bg-slate-50/50 focus:border-emerald-500 transition-all" {...register("name")} />
                </div>
                {errors.name && <p className="text-xs font-bold text-rose-500 ml-1">{errors.name.message}</p>}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-500" />
                  <Input type="email" placeholder="you@example.com" className="pl-12 h-14 rounded-2xl border-2 border-slate-100 bg-slate-50/50 focus:border-emerald-500 transition-all" {...register("email")} />
                </div>
                {errors.email && <p className="text-xs font-bold text-rose-500 ml-1">{errors.email.message}</p>}
              </div>
            </div>

            {/* Phone & Role */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Phone</Label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-500" />
                  <Input placeholder="+20 123..." className="pl-12 h-14 rounded-2xl border-2 border-slate-100 bg-slate-50/50 focus:border-emerald-500 transition-all" {...register("phone")} />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Register As</Label>
                <div className="relative">
                  <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-500" />
                  <select className="w-full h-14 pl-12 pr-4 rounded-2xl border-2 border-slate-100 bg-slate-50/50 focus:border-emerald-500 outline-none transition-all font-bold text-slate-600 appearance-none" {...register("role")}>
                    <option value="patient">Patient</option>
                    <option value="doctor">Doctor</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Passwords */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-500" />
                  <Input type="password" placeholder="••••••••" className="pl-12 h-14 rounded-2xl border-2 border-slate-100 bg-slate-50/50 focus:border-emerald-500 transition-all" {...register("password")} />
                </div>
                {errors.password && <p className="text-xs font-bold text-rose-500 ml-1">{errors.password.message}</p>}
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Confirm</Label>
                <Input type="password" placeholder="••••••••" className="h-14 rounded-2xl border-2 border-slate-100 bg-slate-50/50 focus:border-emerald-500 transition-all" {...register("confirmPassword")} />
                {errors.confirmPassword && <p className="text-xs font-bold text-rose-500 ml-1">{errors.confirmPassword.message}</p>}
              </div>
            </div>

            <Button type="submit" className="w-full h-14 text-lg font-black bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl shadow-lg shadow-emerald-500/20 transition-all active:scale-95" disabled={loading}>
              {loading ? <div className="flex items-center gap-2 italic"><Loader2 className="h-5 w-5 animate-spin" /> Creating Profile...</div> : "REGISTER ACCOUNT"}
            </Button>
          </form>

          <p className="mt-8 text-center text-sm font-bold text-slate-400 uppercase tracking-wide">
            Already have an account?{" "}
            <Link to="/login" className="text-emerald-500 hover:text-emerald-600 underline-offset-4 hover:underline">
              Sign In
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}