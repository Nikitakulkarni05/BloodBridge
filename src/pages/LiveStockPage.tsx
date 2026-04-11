import { useState, useMemo, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, RefreshCw, Filter, Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { searchStock, refreshLiveStock, getStockSummary, allBloodGroups, LiveBloodStock } from '@/data/liveStockData';
import { allStates } from '@/data/bloodBanksData';
import { useToast } from '@/hooks/use-toast';

const PAGE_SIZE = 20;

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

function StatusBadge({ status }: { status: LiveBloodStock['status'] }) {
  if (status === 'available') return <Badge className="bg-success/15 text-success border-success/30 text-[10px]">Available</Badge>;
  if (status === 'low') return <Badge className="bg-warning/15 text-warning border-warning/30 text-[10px]">Low Stock</Badge>;
  return <Badge variant="destructive" className="text-[10px]">Out of Stock</Badge>;
}

function formatTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diffH = Math.floor((now.getTime() - d.getTime()) / 3600000);
  if (diffH < 1) return 'Just now';
  if (diffH === 1) return '1 hour ago';
  if (diffH < 24) return `${diffH} hours ago`;
  return d.toLocaleDateString();
}

export default function LiveStockPage() {
  const { toast } = useToast();
  const [query, setQuery] = useState('');
  const [bloodGroup, setBloodGroup] = useState('all');
  const [state, setState] = useState('all');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [selectedRow, setSelectedRow] = useState<LiveBloodStock | null>(null);

  const results = useMemo(() => {
    return searchStock(query, {
      bloodGroup: bloodGroup !== 'all' ? bloodGroup : undefined,
      state: state !== 'all' ? state : undefined,
      availableOnly,
    });
  }, [query, bloodGroup, state, availableOnly, lastRefresh]);

  const totalPages = Math.ceil(results.length / PAGE_SIZE);
  const pageData = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const summary = useMemo(() => getStockSummary(), [lastRefresh]);
  const criticalCount = summary.filter(s => s.status === 'out_of_stock' || s.status === 'low').length;

  useEffect(() => { setPage(1); }, [query, bloodGroup, state, availableOnly]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      refreshLiveStock();
      setLastRefresh(new Date());
      setRefreshing(false);
      toast({ title: 'Stock Data Refreshed', description: 'Live data updated from eRaktKosh (simulated).' });
    }, 1200);
  }, [toast]);

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold flex items-center gap-2">
            <Activity className="w-6 h-6 text-primary" />
            Live Blood Availability
          </h1>
          <p className="text-muted-foreground text-sm">
            Real-time stock data from eRaktKosh · Last updated: {lastRefresh.toLocaleTimeString()}
          </p>
        </div>
        <Button onClick={handleRefresh} disabled={refreshing} variant="outline" size="sm" className="gap-2">
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing…' : 'Refresh Data'}
        </Button>
      </motion.div>

      {/* Summary Cards */}
      <motion.div variants={item} className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {summary.map(s => (
          <Card key={s.bloodGroup} className={`card-medical cursor-pointer transition-all hover:scale-105 ${
            bloodGroup === s.bloodGroup ? 'ring-2 ring-primary' : ''
          }`} onClick={() => setBloodGroup(bg => bg === s.bloodGroup ? 'all' : s.bloodGroup)}>
            <CardContent className="p-3 text-center">
              <p className="text-lg font-bold font-display">{s.bloodGroup}</p>
              <p className={`text-xl font-bold ${
                s.status === 'available' ? 'text-success' : s.status === 'low' ? 'text-warning' : 'text-destructive'
              }`}>{s.totalUnits}</p>
              <p className="text-[10px] text-muted-foreground">{s.banksWithStock} banks</p>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      {criticalCount > 0 && (
        <motion.div variants={item}>
          <Card className="border-destructive/30 bg-destructive/5">
            <CardContent className="p-4 flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-destructive">Critical Shortage Alert</p>
                <p className="text-xs text-muted-foreground">
                  {summary.filter(s => s.status !== 'available').map(s => `${s.bloodGroup} (${s.totalUnits} units)`).join(' · ')}
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Filters */}
      <motion.div variants={item} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search blood bank, city, blood group…" value={query} onChange={e => setQuery(e.target.value)} className="pl-9" />
        </div>
        <Select value={state} onValueChange={setState}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="All States" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All States</SelectItem>
            {allStates.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={bloodGroup} onValueChange={setBloodGroup}>
          <SelectTrigger className="w-full sm:w-36"><SelectValue placeholder="Blood Group" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Groups</SelectItem>
            {allBloodGroups.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2 px-2">
          <Switch checked={availableOnly} onCheckedChange={setAvailableOnly} />
          <span className="text-xs text-muted-foreground whitespace-nowrap">Available only</span>
        </div>
      </motion.div>

      <motion.div variants={item} className="text-xs text-muted-foreground">
        Showing {results.length} records {query && `matching "${query}"`}
        {bloodGroup !== 'all' && ` · ${bloodGroup}`}
        {state !== 'all' && ` · ${state}`}
      </motion.div>

      {/* Table */}
      <motion.div variants={item}>
        <Card className="card-medical overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Blood Bank</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Blood Group</TableHead>
                  <TableHead className="text-right">Units</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageData.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-12 text-muted-foreground">No records found</TableCell></TableRow>
                ) : pageData.map(row => (
                  <TableRow key={row.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedRow(row)}>
                    <TableCell className="font-medium text-sm max-w-[200px] truncate">{row.bloodBankName}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{row.district}, {row.state}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center justify-center w-10 h-7 rounded bg-primary/10 text-primary text-xs font-bold">{row.bloodGroup}</span>
                    </TableCell>
                    <TableCell className={`text-right font-bold text-sm ${
                      row.unitsAvailable === 0 ? 'text-destructive' : row.unitsAvailable <= 5 ? 'text-warning' : 'text-success'
                    }`}>{row.unitsAvailable}</TableCell>
                    <TableCell><StatusBadge status={row.status} /></TableCell>
                    <TableCell className="text-xs text-muted-foreground">{formatTime(row.lastUpdated)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </motion.div>

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div variants={item} className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">Page {page} of {totalPages}</p>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = page <= 3 ? i + 1 : page + i - 2;
              if (p < 1 || p > totalPages) return null;
              return <Button key={p} variant={p === page ? 'default' : 'outline'} size="sm" onClick={() => setPage(p)}>{p}</Button>;
            })}
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
          </div>
        </motion.div>
      )}

      {/* Detail Modal */}
      {selectedRow && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelectedRow(null)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-background rounded-xl shadow-2xl max-w-md w-full p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display font-bold text-lg">{selectedRow.bloodBankName}</h3>
                <p className="text-sm text-muted-foreground">{selectedRow.district}, {selectedRow.state}</p>
              </div>
              <StatusBadge status={selectedRow.status} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-muted/50 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground">Blood Group</p>
                <p className="text-2xl font-bold text-primary">{selectedRow.bloodGroup}</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground">Units Available</p>
                <p className={`text-2xl font-bold ${
                  selectedRow.unitsAvailable === 0 ? 'text-destructive' : selectedRow.unitsAvailable <= 5 ? 'text-warning' : 'text-success'
                }`}>{selectedRow.unitsAvailable}</p>
              </div>
            </div>
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Last updated: {new Date(selectedRow.lastUpdated).toLocaleString()}
            </div>
            <p className="text-[10px] text-muted-foreground italic">Data sourced from eRaktKosh (simulated). Actual availability may vary.</p>
            <Button className="w-full" onClick={() => setSelectedRow(null)}>Close</Button>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
