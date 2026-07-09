import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { UserCircle, ArrowRight, Star } from 'lucide-react';
import { getDoctorName, getSpecialtyName } from '@/lib/dataUtils';

export default function DoctorCard({ doctor }) {
  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1 border-0 shadow-xl shadow-black/5 bg-card">
      <CardContent className="p-6">
        <div className="flex items-start gap-5">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-emerald-500/10">
            <UserCircle className="h-10 w-10 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-foreground truncate text-lg">{getDoctorName(doctor)}</h3>
              <Star className="h-4 w-4 text-amber-500 fill-amber-500 shrink-0" />
            </div>
            <Badge variant="secondary" className="mt-2 text-xs font-semibold">
              {getSpecialtyName(doctor)}
            </Badge>
            <p className="mt-3 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
              {doctor.bio || 'Experienced healthcare professional'}
            </p>
          </div>
        </div>
        <div className="mt-6 flex gap-3">
          <Button asChild variant="outline" size="sm" className="flex-1 font-semibold rounded-xl">
            <Link to={`/doctors/${doctor._id}`}>View Profile</Link>
          </Button>
          <Button asChild size="sm" className="flex-1 font-semibold rounded-xl shadow-lg shadow-primary/25 bg-gradient-to-r from-primary to-emerald-600 hover:opacity-95">
            <Link to={`/doctors/${doctor._id}/book`}>
              Book Now <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
