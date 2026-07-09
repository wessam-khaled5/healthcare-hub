import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import {
  fetchDoctors,
  fetchSpecialties,
  approveDoctor,
  blockUnblockUser,
  updateDoctor,
  deleteUser,
} from "@/store/adminSlice";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, CheckCircle, ShieldOff, ShieldCheck, Pencil, Trash2, Loader2, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const emptyForm = { name: "", email: "", phone: "", bio: "", experience: 0, specialtyId: "", isApproved: false };

const AdminDoctors = () => {
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const { doctors, specialties, isLoading } = useAppSelector((state) => state.admin);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [toDelete, setToDelete] = useState(null);

  const loadData = () => {
    dispatch(fetchDoctors());
    dispatch(fetchSpecialties());
  };

  useEffect(() => {
    loadData();
    // Poll so the admin sees doctor-side changes (approval requests, profile edits) without a manual refresh.
    const interval = setInterval(() => dispatch(fetchDoctors()), 20000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  const filtered = doctors.filter((d) => {
    const q = search.toLowerCase();
    return d.name?.toLowerCase().includes(q) || d.email?.toLowerCase().includes(q);
  });

  const openEdit = (d) => {
    setEditing(d);
    setForm({
      name: d.name || "",
      email: d.email || "",
      phone: d.phone || "",
      bio: d.bio || "",
      experience: d.experience ?? 0,
      specialtyId: d.specialty?._id || "",
      isApproved: !!d.isApproved,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const res = await dispatch(updateDoctor({ id: editing._id, data: { ...form, experience: Number(form.experience) } }));
    if (updateDoctor.fulfilled.match(res)) {
      toast({ title: "Doctor updated", className: "bg-emerald-500 text-white border-none" });
      setEditing(null);
    } else {
      toast({ title: "Update failed", description: res.payload, variant: "destructive" });
    }
  };

  const handleApprove = async (id) => {
    const res = await dispatch(approveDoctor(id));
    if (approveDoctor.fulfilled.match(res)) toast({ title: "Doctor approved", className: "bg-emerald-500 text-white border-none" });
  };

  const handleBlock = async (id) => {
    await dispatch(blockUnblockUser(id));
  };

  const confirmDelete = async () => {
    const res = await dispatch(deleteUser(toDelete._id));
    if (deleteUser.fulfilled.match(res)) {
      toast({ title: "Doctor deleted", description: "Profile and appointments removed." });
    } else {
      toast({ title: "Delete failed", description: res.payload, variant: "destructive" });
    }
    setToDelete(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Doctors</h1>
          <p className="text-muted-foreground mt-1">Manage doctor accounts, approvals and profiles</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData}>
          <RefreshCw className="w-4 h-4 mr-2" /> Refresh
        </Button>
      </div>

      <Card className="glass-card">
        <CardHeader>
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search doctors..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading && doctors.length === 0 ? (
            <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Specialty</TableHead>
                    <TableHead>Exp.</TableHead>
                    <TableHead>Appointments</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No doctors found</TableCell>
                    </TableRow>
                  ) : (
                    filtered.map((d) => (
                      <TableRow key={d._id}>
                        <TableCell className="font-medium">{d.name}</TableCell>
                        <TableCell className="text-muted-foreground">{d.email}</TableCell>
                        <TableCell>{d.specialty?.name || "—"}</TableCell>
                        <TableCell>{d.experience ? `${d.experience} yrs` : "—"}</TableCell>
                        <TableCell>{d.appointmentCount}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {d.isBlocked && <Badge variant="destructive">Blocked</Badge>}
                            {!d.isApproved && <Badge className="bg-warning text-warning-foreground">Pending</Badge>}
                            {d.isApproved && !d.isBlocked && <Badge className="bg-success text-success-foreground">Active</Badge>}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            {!d.isApproved && (
                              <Button size="sm" variant="outline" onClick={() => handleApprove(d._id)}>
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                            )}
                            <Button size="sm" variant="outline" onClick={() => openEdit(d)}>
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant={d.isBlocked ? "outline" : "secondary"} onClick={() => handleBlock(d._id)}>
                              {d.isBlocked ? <ShieldCheck className="w-4 h-4" /> : <ShieldOff className="w-4 h-4" />}
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => setToDelete(d)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit dialog */}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Doctor</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Experience (years)</Label>
                <Input type="number" min="0" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Specialty</Label>
              <Select value={form.specialtyId || "none"} onValueChange={(v) => setForm({ ...form, specialtyId: v === "none" ? "" : v })}>
                <SelectTrigger><SelectValue placeholder="Select specialty" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">— None —</SelectItem>
                  {specialties.map((s) => (
                    <SelectItem key={s._id} value={s._id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Bio</Label>
              <Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Approval status</Label>
              <Select value={form.isApproved ? "approved" : "pending"} onValueChange={(v) => setForm({ ...form, isApproved: v === "approved" })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this doctor?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes <strong>{toDelete?.name}</strong>, their profile, availability and all related appointments. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminDoctors;
