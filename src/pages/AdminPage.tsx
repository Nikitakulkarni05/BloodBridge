import { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Droplets, FileText, Activity, Check, X, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAppState } from '@/contexts/AppStateContext';

export default function AdminPage() {
  const { inventory, donors, requests, logs, setDonors, setInventory, approveRequest, rejectRequest, addLog } = useAppState();
  const [page, setPage] = useState(1);
  const perPage = 10;

  const paginatedDonors = donors.slice((page - 1) * perPage, page * perPage);
  const totalDonorPages = Math.ceil(donors.length / perPage);

  const handleDeleteDonor = (id: string) => {
    const donor = donors.find(d => d.id === id);
    setDonors(prev => prev.filter(d => d.id !== id));
    addLog(`Donor deleted: ${donor?.name}`, 'Admin', 'warning');
  };

  const handleDeleteInventory = (id: string) => {
    const item = inventory.find(i => i.id === id);
    setInventory(prev => prev.filter(i => i.id !== id));
    addLog(`Inventory removed: ${item?.bloodGroup}`, 'Admin', 'warning');
  };

  const exportCSV = () => {
    const csv = 'Name,BloodGroup,Age,Gender,Phone,Email,Location,LastDonation\n' +
      donors.map(d => `${d.name},${d.bloodGroup},${d.age},${d.gender},${d.phone},${d.email},${d.location},${d.lastDonation}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'donors_export.csv';
    a.click();
    URL.revokeObjectURL(url);
    addLog('Donor data exported to CSV', 'Admin', 'info');
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Admin Panel</h1>
          <p className="text-muted-foreground text-sm">Full system control and management</p>
        </div>
        <Button variant="outline" onClick={exportCSV}>Export Donors CSV</Button>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Donors', value: donors.length, icon: Users, color: 'text-primary bg-primary/10' },
          { label: 'Blood Groups', value: inventory.length, icon: Droplets, color: 'text-info bg-info/10' },
          { label: 'Active Requests', value: requests.filter(r => r.status === 'Pending').length, icon: FileText, color: 'text-warning bg-warning/10' },
          { label: 'Activity Logs', value: logs.length, icon: Activity, color: 'text-success bg-success/10' },
        ].map(s => (
          <Card key={s.label} className="card-medical">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.color}`}>
                <s.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-bold font-display">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="requests">
        <TabsList>
          <TabsTrigger value="requests">Requests</TabsTrigger>
          <TabsTrigger value="donors">Donors</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="logs">Activity Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="requests">
          <Card className="card-medical">
            <CardHeader><CardTitle className="text-base">Pending Requests ({requests.filter(r => r.status === 'Pending').length})</CardTitle></CardHeader>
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
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map(r => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.patientName}</TableCell>
                      <TableCell><Badge variant="secondary" className="font-mono">{r.bloodGroup}</Badge></TableCell>
                      <TableCell>{r.unitsRequired}</TableCell>
                      <TableCell>{r.hospital}</TableCell>
                      <TableCell>
                        {r.urgency === 'Emergency' ? <Badge variant="destructive" className="text-[10px]">Emergency</Badge> : <Badge variant="outline" className="text-[10px]">Normal</Badge>}
                      </TableCell>
                      <TableCell><Badge variant="secondary" className="text-[10px]">{r.status}</Badge></TableCell>
                      <TableCell className="text-right">
                        {r.status === 'Pending' && (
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
        </TabsContent>

        <TabsContent value="donors">
          <Card className="card-medical">
            <CardHeader><CardTitle className="text-base">All Donors ({donors.length})</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Blood Group</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedDonors.map(d => (
                    <TableRow key={d.id}>
                      <TableCell className="font-medium">{d.name}</TableCell>
                      <TableCell><Badge variant="secondary" className="font-mono">{d.bloodGroup}</Badge></TableCell>
                      <TableCell>{d.location}</TableCell>
                      <TableCell className="text-muted-foreground">{d.phone}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteDonor(d.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">Page {page} of {totalDonorPages}</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
                  <Button variant="outline" size="sm" disabled={page >= totalDonorPages} onClick={() => setPage(p => p + 1)}>Next</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inventory">
          <Card className="card-medical">
            <CardHeader><CardTitle className="text-base">Blood Inventory</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Blood Group</TableHead>
                    <TableHead>Units</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Updated</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inventory.map(item => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium font-mono">{item.bloodGroup}</TableCell>
                      <TableCell>{item.unitsAvailable}</TableCell>
                      <TableCell>
                        <Badge variant={item.status === 'critical' ? 'destructive' : item.status === 'low' ? 'outline' : 'secondary'}>{item.status}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{item.lastUpdated}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteInventory(item.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs">
          <Card className="card-medical">
            <CardHeader><CardTitle className="text-base">Activity Logs</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {logs.map(log => (
                  <div key={log.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 text-sm">
                    <div className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0 ${
                      log.type === 'success' ? 'bg-success' : log.type === 'warning' ? 'bg-warning' : log.type === 'error' ? 'bg-emergency' : 'bg-info'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p>{log.action}</p>
                      <p className="text-xs text-muted-foreground">{log.user} · {log.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
