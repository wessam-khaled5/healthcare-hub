import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import { fetchAppointments } from "@/store/adminSlice";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2 } from "lucide-react";

const statusColors = {
  pending: "bg-warning text-warning-foreground",
  confirmed: "bg-primary text-primary-foreground",
  completed: "bg-success text-success-foreground",
  cancelled: "bg-destructive text-destructive-foreground",
};

const AdminAppointments = () => {
  const dispatch = useAppDispatch();
  const { appointments, isLoading } = useAppSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchAppointments());
  }, [dispatch]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Appointments</h1>
        <p className="text-muted-foreground mt-1">View all scheduled appointments</p>
      </div>

      <Card className="glass-card">
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {appointments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No appointments found
                      </TableCell>
                    </TableRow>
                  ) : (
                    appointments.map((apt) => (
                      <TableRow key={apt._id}>
                        <TableCell className="font-medium">{apt.patient?.name || "N/A"}</TableCell>
                        <TableCell>{apt.doctor?.name || "N/A"}</TableCell>
                        <TableCell className="text-muted-foreground">{new Date(apt.date).toLocaleDateString()}</TableCell>
                        <TableCell className="text-muted-foreground">{apt.time}</TableCell>
                        <TableCell>
                          <Badge className={`capitalize ${statusColors[apt.status] || ""}`}>{apt.status}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground max-w-[200px] truncate">{apt.notes || "—"}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminAppointments;
