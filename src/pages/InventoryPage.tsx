import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppState } from '@/contexts/AppStateContext';
import { BloodInventory } from '@/data/mockData';

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function InventoryPage() {
  const { inventory, setInventory, addLog } = useAppState();
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<BloodInventory | null>(null);
  const [form, setForm] = useState({ bloodGroup: '', units: '' });
  const [detailItem, setDetailItem] = useState<BloodInventory | null>(null);

  const filtered = inventory.filter(i => i.bloodGroup.toLowerCase().includes(search.toLowerCase()));
  const lowStock = inventory.filter(i => i.status === 'critical' || i.status === 'low');

  const handleSave = () => {
    const units = parseInt(form.units);
    const status: BloodInventory['status'] = units <= 3 ? 'critical' : units <= 10 ? 'low' : 'normal';
    if (editing) {
      setInventory(prev => prev.map(d => d.id === editing.id ? { ...d, unitsAvailable: units, status, lastUpdated: new Date().toISOString().split('T')[0] } : d));
      addLog(`Inventory updated: ${editing.bloodGroup} → ${units} units`, 'Admin', 'info');
    } else {
      setInventory(prev => [...prev, { id: Date.now().toString(), bloodGroup: form.bloodGroup, unitsAvailable: units, lastUpdated: new Date().toISOString().split('T')[0], status }]);
      addLog(`New blood stock added: ${form.bloodGroup} (${units} units)`, 'Admin', 'success');
    }
    setDialogOpen(false);
    setEditing(null);
    setForm({ bloodGroup: '', units: '' });
  };

  const handleEdit = (item: BloodInventory) => {
    setEditing(item);
    setForm({ bloodGroup: item.bloodGroup, units: item.unitsAvailable.toString() });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    const item = inventory.find(i => i.id === id);
    setInventory(prev => prev.filter(d => d.id !== id));
    addLog(`Blood stock removed: ${item?.bloodGroup}`, 'Admin', 'warning');
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Blood Inventory</h1>
          <p className="text-muted-foreground text-sm">Manage blood group stock levels</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) { setEditing(null); setForm({ bloodGroup: '', units: '' }); } }}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> Add Stock</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editing ? 'Edit' : 'Add'} Blood Stock</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-1.5">
                <Label>Blood Group</Label>
                <Select value={form.bloodGroup} onValueChange={v => setForm({ ...form, bloodGroup: v })} disabled={!!editing}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{bloodGroups.map(bg => <SelectItem key={bg} value={bg}>{bg}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Units Available</Label>
                <Input type="number" value={form.units} onChange={e => setForm({ ...form, units: e.target.value })} />
              </div>
              <Button onClick={handleSave} className="w-full" disabled={!form.bloodGroup || !form.units}>Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {lowStock.length > 0 && (
        <Card className="border-emergency/30 bg-emergency/5">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-emergency flex-shrink-0" />
            <div>
              <p className="text-sm font-medium">Low Stock Alert</p>
              <p className="text-xs text-muted-foreground">{lowStock.map(l => `${l.bloodGroup} (${l.unitsAvailable} units)`).join(', ')}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Detail dialog */}
      <Dialog open={!!detailItem} onOpenChange={o => { if (!o) setDetailItem(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Blood Group Details</DialogTitle></DialogHeader>
          {detailItem && (
            <div className="space-y-4 pt-2">
              <div className="text-center">
                <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl font-bold text-primary">{detailItem.bloodGroup}</span>
                </div>
                <p className="text-3xl font-bold font-display">{detailItem.unitsAvailable} units</p>
                <Badge variant={detailItem.status === 'critical' ? 'destructive' : detailItem.status === 'low' ? 'outline' : 'secondary'} className="mt-2">{detailItem.status}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><p className="text-muted-foreground">Last Updated</p><p className="font-medium">{detailItem.lastUpdated}</p></div>
                <div><p className="text-muted-foreground">Threshold</p><p className="font-medium">{detailItem.status === 'critical' ? '≤3 units' : detailItem.status === 'low' ? '≤10 units' : '>10 units'}</p></div>
              </div>
              <div className="flex gap-2">
                <Button className="flex-1" onClick={() => { handleEdit(detailItem); setDetailItem(null); }}>Edit Stock</Button>
                <Button variant="destructive" onClick={() => { handleDelete(detailItem.id); setDetailItem(null); }}>Remove</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Card className="card-medical">
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-base">All Blood Groups</CardTitle>
          <Input placeholder="Search blood group..." value={search} onChange={e => setSearch(e.target.value)} className="w-48 h-9" />
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Blood Group</TableHead>
                <TableHead>Units Available</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(item => (
                <TableRow key={item.id} className="cursor-pointer" onClick={() => setDetailItem(item)}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center">
                        <span className="text-xs font-bold text-primary">{item.bloodGroup}</span>
                      </div>
                      {item.bloodGroup}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{item.unitsAvailable}</TableCell>
                  <TableCell>
                    <Badge variant={item.status === 'critical' ? 'destructive' : item.status === 'low' ? 'outline' : 'secondary'}>{item.status}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{item.lastUpdated}</TableCell>
                  <TableCell className="text-right" onClick={e => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Pencil className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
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
