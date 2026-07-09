import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDispatch } from "react-redux";
import { login as loginApi } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { setCredentials } from "@/store/authSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Stethoscope, Mail, Lock, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";


const schema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function Login() {
  const { toast } = useToast();
  const { login: authLogin } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await loginApi(data.email, data.password);
      const token = res.token;
      const userName = res.userName ?? res.name ?? res.username ?? "User";
      const role = res.role;
      const id = res.id ?? res.userId;

      authLogin({ token, userName, role, id });
      // Mirror the session into Redux so admin pages (which read state.auth) update instantly.
      dispatch(setCredentials({ token, user: { id, name: userName, role } }));

      toast({ 
        title: `Welcome back, ${userName}!`,
        className: "bg-emerald-500 text-white border-none" 
      });

     
      if (role === "admin") {
        navigate("/admin", { replace: true });
      } else if (role === "doctor") {
        navigate("/doctor/dashboard", { replace: true });
      } else {
        navigate("/", { replace: true });
      }

    } catch (err) {
      toast({ 
        title: "Login failed", 
        description: err?.message || "Check your email or password",
        variant: "destructive" 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1a3a3a] p-4 font-sans">
      {/* عناصر جمالية في الخلفية */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/10 rounded-full blur-[120px]" />
      </div>

      <Card className="w-full max-w-md shadow-2xl border-none rounded-[2.5rem] bg-white/95 backdrop-blur-sm overflow-hidden relative z-10">
        <CardHeader className="space-y-2 text-center pb-2 pt-10">
          <div className="flex justify-center mb-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500 shadow-xl shadow-emerald-500/30">
              <Stethoscope className="h-9 w-9 text-white" />
            </div>
          </div>
          <CardTitle className="text-3xl font-black text-slate-800 tracking-tight">Health Connect</CardTitle>
          <CardDescription className="font-medium text-slate-500 text-base italic">
            Enter your credentials to access your panel
          </CardDescription>
        </CardHeader>

        <CardContent className="p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-500" />
                <Input
                  id="email"
                  type="email"
                  placeholder="doctor@example.com"
                  className="pl-12 h-14 rounded-2xl border-2 border-slate-100 focus:border-emerald-500 transition-all bg-slate-50/50"
                  {...register("email")}
                />
              </div>
              {errors.email && <p className="text-xs font-bold text-rose-500 ml-1">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Security Password</Label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-500" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className="pl-12 h-14 rounded-2xl border-2 border-slate-100 focus:border-emerald-500 transition-all bg-slate-50/50"
                  {...register("password")}
                />
              </div>
              {errors.password && <p className="text-xs font-bold text-rose-500 ml-1">{errors.password.message}</p>}
            </div>

            <Button 
              type="submit" 
              className="w-full h-14 text-lg font-black bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl shadow-lg shadow-emerald-500/20 transition-all active:scale-95" 
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center gap-2 italic">
                  <Loader2 className="h-5 w-5 animate-spin" /> Authenticating...
                </div>
              ) : (
                "SIGN IN NOW"
              )}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm font-bold text-slate-400 uppercase tracking-wide">
              New to the platform?{" "}
              <Link to="/register" className="text-emerald-500 hover:text-emerald-600 underline-offset-4 hover:underline">
                Create Account
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}