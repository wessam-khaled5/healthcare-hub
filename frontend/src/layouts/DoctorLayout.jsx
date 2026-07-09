import { Link, useNavigate, Outlet, NavLink } from "react-router-dom";
import { LayoutDashboard, UserCircle, Calendar, ClipboardList, LogOut, Stethoscope } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function DoctorLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const userName = user?.name || "Doctor";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-b from-background to-muted/20 font-sans text-left">
      {/* Sidebar */}
      <aside className="w-72 flex flex-col p-6 border-r border-border/80 bg-card/95 shadow-xl">
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-emerald-600 shadow-lg shadow-primary/25">
            <Stethoscope size={20} className="text-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-[0.16em]">
              Health Connect
            </span>
            <span className="text-lg font-semibold text-foreground tracking-tight">
              Doctor Panel
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          <SidebarLink to="/doctor/dashboard" icon={<LayoutDashboard size={18} />} label="Dashboard" />
          <SidebarLink to="/doctor/profile" icon={<UserCircle size={18} />} label="Profile" />
          <SidebarLink to="/doctor/availability" icon={<Calendar size={18} />} label="Availability" />
          <SidebarLink to="/doctor/appointments" icon={<ClipboardList size={18} />} label="Appointments" />
        </nav>

        <div className="mt-6 pt-4 border-t border-border/70 space-y-2">
          <p className="text-xs text-muted-foreground font-medium truncate">
            Signed in as <span className="font-semibold text-foreground">{userName}</span>
          </p>
          <button
            onClick={handleLogout}
            className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-muted/80 px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-destructive hover:text-destructive-foreground hover:border-destructive transition-colors"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 flex">
        <div className="flex-1 m-5 md:m-7 rounded-3xl bg-card/95 shadow-xl border border-border/80 overflow-hidden">
          <div className="h-full overflow-y-auto p-4 md:p-6">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}

function SidebarLink({ to, icon, label }) {
  return (
    <NavLink 
      to={to} 
      className={({ isActive }) => 
        `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors group ${
          isActive
            ? "bg-primary/10 text-primary shadow-sm shadow-primary/20"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`
      }
    >
      <span className="group-hover:scale-110 transition-transform duration-300">{icon}</span>
      <span className="truncate">{label}</span>
    </NavLink>
  );
}