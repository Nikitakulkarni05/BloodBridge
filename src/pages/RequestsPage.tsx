import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Check, X, Eye, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppState } from '@/contexts/AppStateContext';
import { useAuth } from '@/contexts/AuthContext';
import { BloodRequest } from '@/data/mockData';

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function RequestsPage() {
  const { requests, setRequests, approveRequest, rejectRequest, addLog } = useAppState();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailRequest, setDetailRequest] = useState<BloodRequest | null>(null);
  const [form, setForm] = useState({ patientName: '', bloodGroup: 'A+', unitsRequired: '1', hospital: '', urgency: 'Normal' as 'Normal' | 'Emergency' });

  const filtered = requests.filter(r => {
    const matchSearch = r.patientName.toLowerCase().includes(search.toLowerCase()) || r.hospital.toLowerCase().includes(search.toLowerCase()) || r.bloodGroup.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || r.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const handleSubmit = () => {
    const newRequest: BloodRequest = {
      id: Date.now().toString(),
      patientName: form.patientName,
      bloodGroup: form.bloodGroup,
      unitsRequired: parseInt(form.unitsRequired),
      hospital: form.hospital,
      urgency: form.urgency,
      status: 'Pending',
      requestDate: new Date().toISOString().split('T')[0],
      requestedBy: user?.name || 'Unknown',
    };
    setRequests(prev => [newRequest, ...prev]);
    addLog(`New blood request submitted for ${form.patientName} (${form.bloodGroup})`, user?.name || 'User', form.urgency === 'Emergency' ? 'error' : 'info');
    setDialogOpen(false);
    setForm({ patientName: '', bloodGroup: 'A+', unitsRequired: '1', hospital: '', urgency: 'Normal' });
  };

  const statusColor = (s: string) => {
    if (s === 'Approved') return 'bg-success/10 text-success border-success/20';
    if (s === 'Rejected') return 'bg-destructive/10 text-destructive border-destructive/20';
    return 'bg-warning/10 text-warning border-warning/20';
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Blood Requests</h1>
          <p className="text-muted-foreground text-sm">Manage and track blood requests</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> New Request</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Submit Blood Request</DialogTitle></DialogHeader>
            <div className="space-y-3 pt-4">
              <div className="space-y-1.5">
                <Label>Patient Name</Label>
                <Input value={form.patientName} onChange={e => setForm({ ...form, patientName: e.target.value })} placeholder="Patient full name" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Blood Group</Label>
                  <Select value={form.bloodGroup} onValueChange={v => setForm({ ...form, bloodGroup: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{bloodGroups.map(bg => <SelectItem key={bg} value={bg}>{bg}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Units Required</Label>
                  <Input type="number" min="1" value={form.unitsRequired} onChange={e => setForm({ ...form, unitsRequired: e.target.value })} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Hospital</Label>
                <Input value={form.hospital} onChange={e => setForm({ ...form, hospital: e.target.value })} placeholder="Hospital name" />
              </div>
              <div className="space-y-1.5">
                <Label>Urgency</Label>
                <Select value={form.urgency} onValueChange={(v: 'Normal' | 'Emergency') => setForm({ ...form, urgency: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Normal">Normal</SelectItem>
                    <SelectItem value="Emergency">Emergency</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleSubmit} className="w-full" disabled={!form.patientName || !form.hospital}>Submit Request</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {(['Pending', 'Approved', 'Rejected'] as const).map(status => (
          <Card key={status} className="card-medical">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold font-display">{requests.filter(r => r.status === status).length}</p>
              <p className="text-sm text-muted-foreground">{status}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detail dialog */}
      <Dialog open={!!detailRequest} onOpenChange={o => { if (!o) setDetailRequest(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Request Details</DialogTitle></DialogHeader>
          {detailRequest && (
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-xs text-muted-foreground">Patient</p><p className="font-medium">{detailRequest.patientName}</p></div>
                <div><p className="text-xs text-muted-foreground">Blood Group</p><Badge variant="secondary" className="font-mono mt-1">{detailRequest.bloodGroup}</Badge></div>
                <div><p className="text-xs text-muted-foreground">Hospital</p><p className="font-medium">{detailRequest.hospital}</p></div>
                <div><p className="text-xs text-muted-foreground">Units</p><p className="font-medium">{detailRequest.unitsRequired}</p></div>
                <div><p className="text-xs text-muted-foreground">Requested By</p><p className="font-medium">{detailRequest.requestedBy}</p></div>
                <div><p className="text-xs text-muted-foreground">Date</p><p className="font-medium">{detailRequest.requestDate}</p></div>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={`${statusColor(detailRequest.status)} border`}>{detailRequest.status}</Badge>
                {detailRequest.urgency === 'Emergency' && <Badge variant="destructive" className="animate-pulse-blood">Emergency</Badge>}
              </div>
              {detailRequest.status === 'Pending' && user?.role === 'admin' && (
                <div className="flex gap-2 pt-2">
                  <Button className="flex-1 bg-success hover:bg-success/90 text-success-foreground" onClick={() => { approveRequest(detailRequest.id); setDetailRequest(null); }}>
                    <Check className="w-4 h-4 mr-2" /> Approve
                  </Button>
                  <Button variant="destructive" className="flex-1" onClick={() => { rejectRequest(detailRequest.id); setDetailRequest(null); }}>
                    <X className="w-4 h-4 mr-2" /> Reject
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Card className="card-medical">
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-base">All Requests</CardTitle>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 w-48 h-9" />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-32 h-9"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Approved">Approved</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Blood Group</TableHead>
                <TableHead>Units</TableHead>
                <TableHead>Hospital</TableHead>
                <TableHead>Urgency</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(r => (
                <TableRow key={r.id} className="cursor-pointer" onClick={() => setDetailRequest(r)}>
                  <TableCell className="font-medium">{r.patientName}</TableCell>
                  <TableCell><Badge variant="secondary" className="font-mono">{r.bloodGroup}</Badge></TableCell>
                  <TableCell>{r.unitsRequired}</TableCell>
                  <TableCell>{r.hospital}</TableCell>
                  <TableCell>
                    {r.urgency === 'Emergency' ? <Badge variant="destructive" className="text-[10px]">Emergency</Badge> : <Badge variant="outline" className="text-[10px]">Normal</Badge>}
                  </TableCell>
                  <TableCell><Badge className={`${statusColor(r.status)} border text-[10px]`}>{r.status}</Badge></TableCell>
                  <TableCell className="text-muted-foreground">{r.requestDate}</TableCell>
                  <TableCell className="text-right" onClick={e => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" onClick={() => setDetailRequest(r)}><Eye className="w-4 h-4" /></Button>
                    {r.status === 'Pending' && user?.role === 'admin' && (
                      <>
                        <Button variant="ghost" size="icon" onClick={() => approveRequest(r.id)}><Check className="w-4 h-4 text-success" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => rejectRequest(r.id)}><X className="w-4 h-4 text-destructive" /></Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </motion.div>
  );
}
