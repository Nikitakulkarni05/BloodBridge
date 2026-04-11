import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Building2, MapPin, Phone, Mail, Shield, Calendar, CheckCircle2, XCircle, Beaker, Syringe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { bloodBanksData } from '@/data/bloodBanksData';

export default function BloodBankDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const bank = bloodBanksData.find(b => b.id === Number(id));

  if (!bank) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <h2 className="text-xl font-bold">Blood Bank Not Found</h2>
        <p className="text-muted-foreground mt-2">The requested facility could not be found.</p>
        <Button className="mt-4" onClick={() => navigate('/blood-banks')}>Back to Directory</Button>
      </div>
    );
  }

  const details = [
    { icon: Building2, label: 'Facility Name', value: bank.name },
    { icon: MapPin, label: 'State', value: bank.state },
    { icon: MapPin, label: 'District', value: bank.district },
    { icon: MapPin, label: 'Address', value: bank.address },
    { icon: Phone, label: 'Phone', value: bank.phone },
    { icon: Mail, label: 'Email', value: bank.email },
    { icon: Shield, label: 'License No.', value: bank.license },
    { icon: Calendar, label: 'Established', value: new Date(bank.established).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }) },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
      <Button variant="ghost" onClick={() => navigate('/blood-banks')} className="gap-2">
        <ArrowLeft className="h-4 w-4" /> Back to Directory
      </Button>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">{bank.name}</h1>
          <p className="text-muted-foreground text-sm mt-1">{bank.district}, {bank.state}</p>
        </div>
        <div className="flex gap-2">
          <Badge variant={bank.category === 'Blood Bank' ? 'default' : 'outline'}>{bank.category}</Badge>
          <Badge
            variant={bank.status === 'Operational' ? 'secondary' : 'destructive'}
            className={bank.status === 'Operational' ? 'bg-success/15 text-success border-success/30' : ''}
          >
            {bank.status === 'Operational' ? <CheckCircle2 className="h-3 w-3 mr-1" /> : <XCircle className="h-3 w-3 mr-1" />}
            {bank.status}
          </Badge>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="card-medical">
          <CardHeader><CardTitle className="text-base">Facility Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {details.map(d => (
              <div key={d.label} className="flex items-start gap-3">
                <d.icon className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">{d.label}</p>
                  <p className="text-sm font-medium">{d.value}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="card-medical">
          <CardHeader><CardTitle className="text-base">Capabilities</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Beaker className={`h-5 w-5 ${bank.componentFacility ? 'text-success' : 'text-muted-foreground'}`} />
              <div>
                <p className="text-sm font-medium">Component Separation Facility</p>
                <p className="text-xs text-muted-foreground">
                  {bank.componentFacility ? 'Available — Can separate blood into components (RBC, Platelets, Plasma)' : 'Not Available'}
                </p>
              </div>
              {bank.componentFacility ? <CheckCircle2 className="h-4 w-4 text-success ml-auto" /> : <XCircle className="h-4 w-4 text-muted-foreground ml-auto" />}
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Syringe className={`h-5 w-5 ${bank.apheresisFacility ? 'text-success' : 'text-muted-foreground'}`} />
              <div>
                <p className="text-sm font-medium">Apheresis Facility</p>
                <p className="text-xs text-muted-foreground">
                  {bank.apheresisFacility ? 'Available — Can collect specific blood components directly' : 'Not Available'}
                </p>
              </div>
              {bank.apheresisFacility ? <CheckCircle2 className="h-4 w-4 text-success ml-auto" /> : <XCircle className="h-4 w-4 text-muted-foreground ml-auto" />}
            </div>

            <div className="mt-6 p-4 rounded-lg border border-primary/20 bg-primary/5">
              <h4 className="text-sm font-semibold text-primary mb-2">Blood Groups Handled</h4>
              <div className="flex flex-wrap gap-2">
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(g => (
                  <Badge key={g} variant="outline" className="border-primary/30 text-primary">{g}</Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
