import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, MapPin, Droplets, Calendar, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppState } from '@/contexts/AppStateContext';

export default function DonorProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { donors, requests } = useAppState();
  const donor = donors.find(d => d.id === id);

  if (!donor) return (
    <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
      <p>Donor not found</p>
      <Button variant="ghost" className="mt-2" onClick={() => navigate('/donors')}>Go Back</Button>
    </div>
  );

  const donorRequests = requests.filter(r => r.bloodGroup === donor.bloodGroup);
  const lastDonationDate = new Date(donor.lastDonation);
  const daysSinceDonation = Math.floor((Date.now() - lastDonationDate.getTime()) / (1000 * 60 * 60 * 24));
  const eligible = daysSinceDonation >= 56;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <Button variant="ghost" onClick={() => navigate('/donors')} className="gap-2">
        <ArrowLeft className="w-4 h-4" /> Back to Donors
      </Button>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card className="card-medical lg:col-span-1">
          <CardContent className="p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <User className="w-10 h-10 text-primary" />
            </div>
            <h2 className="font-display text-xl font-bold">{donor.name}</h2>
            <Badge variant="secondary" className="font-mono mt-2 text-base px-3 py-1">{donor.bloodGroup}</Badge>
            <div className="mt-4">
              {eligible ? (
                <Badge className="bg-success/10 text-success border border-success/20">Eligible to Donate</Badge>
              ) : (
                <Badge className="bg-warning/10 text-warning border border-warning/20">Not Eligible ({56 - daysSinceDonation} days left)</Badge>
              )}
            </div>
            <div className="mt-6 space-y-3 text-sm text-left">
              <div className="flex items-center gap-3"><User className="w-4 h-4 text-muted-foreground" /><span>{donor.age} years, {donor.gender}</span></div>
              <div className="flex items-center gap-3"><Phone className="w-4 h-4 text-muted-foreground" /><span>{donor.phone}</span></div>
              <div className="flex items-center gap-3"><Mail className="w-4 h-4 text-muted-foreground" /><span>{donor.email}</span></div>
              <div className="flex items-center gap-3"><MapPin className="w-4 h-4 text-muted-foreground" /><span>{donor.location}</span></div>
              <div className="flex items-center gap-3"><Calendar className="w-4 h-4 text-muted-foreground" /><span>Last: {donor.lastDonation}</span></div>
            </div>
          </CardContent>
        </Card>

        {/* Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="card-medical">
            <CardHeader><CardTitle className="text-base">Donation History</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[donor.lastDonation, '2025-10-15', '2025-06-20'].map((date, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                    <Droplets className="w-5 h-5 text-primary" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Blood Donation - {donor.bloodGroup}</p>
                      <p className="text-xs text-muted-foreground">{date}</p>
                    </div>
                    <Badge variant="secondary">1 unit</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="card-medical">
            <CardHeader><CardTitle className="text-base">Matching Requests ({donor.bloodGroup})</CardTitle></CardHeader>
            <CardContent>
              {donorRequests.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No matching requests</p>
              ) : (
                <div className="space-y-2">
                  {donorRequests.slice(0, 5).map(r => (
                    <div key={r.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div>
                        <p className="text-sm font-medium">{r.patientName}</p>
                        <p className="text-xs text-muted-foreground">{r.hospital} · {r.requestDate}</p>
                      </div>
                      <Badge className={r.status === 'Approved' ? 'bg-success/10 text-success border border-success/20' : r.status === 'Rejected' ? 'bg-destructive/10 text-destructive' : 'bg-warning/10 text-warning border border-warning/20'}>
                        {r.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}
