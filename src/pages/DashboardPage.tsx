import { motion } from 'framer-motion';
import { Droplets, Users, FileText, AlertTriangle, TrendingUp, TrendingDown, Building2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAppState } from '@/contexts/AppStateContext';
import { bloodStockTrends } from '@/data/mockData';
import { bloodBanksData, allStates } from '@/data/bloodBanksData';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useMemo } from 'react';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

export default function DashboardPage() {
  const { inventory, donors, requests, logs } = useAppState();

  const totalOperational = bloodBanksData.filter(b => b.status === 'Operational').length;

  const stateChartData = useMemo(() => {
    const top10 = allStates
      .map(s => ({ state: s, count: bloodBanksData.filter(b => b.state === s).length }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .map(d => ({ ...d, state: d.state.length > 12 ? d.state.slice(0, 12) + '…' : d.state }));
    return top10;
  }, []);

  const stats = [
    { label: 'Blood Banks', value: bloodBanksData.length, icon: Building2, trend: `${totalOperational} operational`, up: true, color: 'text-info', bg: 'bg-info/10' },
    { label: 'Total Blood Units', value: inventory.reduce((s, i) => s + i.unitsAvailable, 0), icon: Droplets, trend: `${inventory.length} groups`, up: true, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Registered Donors', value: donors.length, icon: Users, trend: '+3 this week', up: true, color: 'text-success', bg: 'bg-success/10' },
    { label: 'Active Requests', value: requests.filter(r => r.status === 'Pending').length, icon: FileText, trend: `${requests.filter(r => r.urgency === 'Emergency' && r.status === 'Pending').length} urgent`, up: false, color: 'text-warning', bg: 'bg-warning/10' },
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground text-sm">Blood Bank Management System — Real Data from data.gov.in</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <motion.div key={s.label} variants={item}>
            <Card className="card-medical">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{s.label}</p>
                    <p className="text-3xl font-bold font-display mt-1">{s.value}</p>
                  </div>
                  <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center`}>
                    <s.icon className={`w-5 h-5 ${s.color}`} />
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-3 text-xs">
                  {s.up ? <TrendingUp className="w-3 h-3 text-success" /> : <TrendingDown className="w-3 h-3 text-emergency" />}
                  <span className={s.up ? 'text-success' : 'text-emergency'}>{s.trend}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div variants={item}>
          <Card className="card-medical">
            <CardHeader><CardTitle className="text-base">Blood Stock Trends</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={bloodStockTrends}>
                  <defs>
                    <linearGradient id="colorAp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(0, 72%, 51%)" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="hsl(0, 72%, 51%)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorOp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(210, 72%, 50%)" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="hsl(210, 72%, 50%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(0,0%,90%)" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="A+" stroke="hsl(0,72%,51%)" fill="url(#colorAp)" strokeWidth={2} />
                  <Area type="monotone" dataKey="O+" stroke="hsl(210,72%,50%)" fill="url(#colorOp)" strokeWidth={2} />
                  <Area type="monotone" dataKey="B+" stroke="hsl(142,72%,40%)" fill="transparent" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card className="card-medical">
            <CardHeader><CardTitle className="text-base">Blood Banks by State (Top 10)</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={stateChartData} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(0,0%,90%)" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="state" type="category" tick={{ fontSize: 11 }} width={100} />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(0, 72%, 51%)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <motion.div variants={item} className="lg:col-span-2">
          <Card className="card-medical">
            <CardHeader><CardTitle className="text-base">Recent Activity</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {logs.slice(0, 8).map((log) => (
                  <div key={log.id} className="flex items-start gap-3 text-sm">
                    <div className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0 ${
                      log.type === 'success' ? 'bg-success' : log.type === 'warning' ? 'bg-warning' : log.type === 'error' ? 'bg-emergency' : 'bg-info'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground">{log.action}</p>
                      <p className="text-xs text-muted-foreground">{log.user} · {log.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card className="card-medical h-full">
            <CardHeader><CardTitle className="text-base">Blood Stock</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {inventory.map((b) => (
                <div key={b.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <span className="text-xs font-bold text-primary">{b.bloodGroup}</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{b.unitsAvailable} units</p>
                      <p className="text-xs text-muted-foreground">{b.lastUpdated}</p>
                    </div>
                  </div>
                  <Badge variant={b.status === 'critical' ? 'destructive' : b.status === 'low' ? 'outline' : 'secondary'} className="text-[10px]">{b.status}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
