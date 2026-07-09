import { useEffect, useState } from 'react';
import { fetchDoctors, fetchSpecialties } from '@/services/api';
import DoctorCard from '@/components/DoctorCard';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, Stethoscope, RefreshCw } from 'lucide-react';

export default function DoctorsList() {
  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadSpecialties = () => fetchSpecialties().then(setSpecialties).catch(() => setSpecialties([]));
  const loadDoctors = () => {
    setLoading(true);
    setError(null);
    const params = {};
    if (selectedSpecialty !== 'all') params.specialty = selectedSpecialty;
    if (debouncedSearch) params.search = debouncedSearch;
    return fetchDoctors(params)
      .then(setDoctors)
      .catch((e) => { setDoctors([]); setError(e.message); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadSpecialties(); }, []);
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);
  useEffect(() => { loadDoctors(); }, [selectedSpecialty, debouncedSearch]);

  return (
    <div className="space-y-8">
      <div className="text-center space-y-3">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Find a Doctor</h1>
        <p className="text-muted-foreground max-w-xl mx-auto">
          Browse our network of specialists and book appointments that fit your schedule
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by doctor name or specialty..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-12 h-12 text-base rounded-xl border-2 focus:border-primary/50"
          />
        </div>
        <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
          <SelectTrigger className="w-full sm:w-[220px] h-12 rounded-xl border-2">
            <SelectValue placeholder="All Specialties" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Specialties</SelectItem>
            {specialties.map((s) => (
              <SelectItem key={s._id} value={s._id}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon" className="h-12 w-12 shrink-0" onClick={loadDoctors} disabled={loading}>
          <RefreshCw className={loading ? 'animate-spin' : ''} />
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-72 rounded-2xl bg-muted/40 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-20 text-center rounded-2xl border-2 border-dashed border-muted-foreground/20">
          <p className="text-destructive font-medium">Could not load doctors</p>
          <p className="text-sm text-muted-foreground mt-1">{error}</p>
          <Button variant="outline" className="mt-4" onClick={loadDoctors}>Retry</Button>
        </div>
      ) : doctors.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center rounded-2xl border-2 border-dashed border-muted-foreground/20 bg-muted/20">
          <div className="rounded-full bg-primary/10 p-6 mb-4">
            <Stethoscope className="h-14 w-14 text-primary" />
          </div>
          <p className="text-xl font-semibold text-foreground">No doctors found</p>
          <p className="text-muted-foreground mt-2 max-w-md">
            {specialties.length === 0
              ? 'No data in database. Run in backend folder: npm run seed'
              : 'Try adjusting your filters or run "npm run seed" in backend to add sample doctors.'}
          </p>
          <code className="mt-4 px-4 py-2 rounded-lg bg-muted text-sm font-mono">cd backend && npm run seed</code>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((d) => (
            <DoctorCard key={d._id} doctor={d} />
          ))}
        </div>
      )}
    </div>
  );
}
