import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Brain, TrendingUp, TrendingDown, Minus, AlertTriangle, Activity, Lightbulb, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine,
} from 'recharts';
import { generatePredictions, getDemandSupplyChartData, historicalData, type Prediction } from '@/data/predictionData';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

function RiskBadge({ level }: { level: string }) {
  const cls = level === 'critical' ? 'bg-destructive text-destructive-foreground' : level === 'warning' ? 'bg-yellow-500 text-white' : 'bg-green-500 text-white';
  return <Badge className={cls}>{level.charAt(0).toUpperCase() + level.slice(1)}</Badge>;
}

function TrendIcon({ trend }: { trend: string }) {
  if (trend === 'increasing') return <TrendingUp className="h-4 w-4 text-destructive" />;
  if (trend === 'decreasing') return <TrendingDown className="h-4 w-4 text-green-600" />;
  return <Minus className="h-4 w-4 text-muted-foreground" />;
}

export default function PredictionsPage() {
  const predictions = useMemo(() => generatePredictions(), []);
  const [selectedBG, setSelectedBG] = useState('O+');
  const chartData = useMemo(() => getDemandSupplyChartData(selectedBG), [selectedBG]);

  const criticals = predictions.filter(p => p.riskLevel === 'critical');
  const warnings = predictions.filter(p => p.riskLevel === 'warning');
  const totalDemand = predictions.reduce((s, p) => s + p.predictedDemand3m, 0);
  const totalSupply = predictions.reduce((s, p) => s + p.predictedSupply3m, 0);

  // Summary bar chart
  const summaryChart = predictions.map(p => ({
    bloodGroup: p.bloodGroup,
    demand: p.predictedDemand3m,
    supply: p.predictedSupply3m,
    deficit: Math.max(0, p.predictedDemand3m - p.predictedSupply3m),
  }));

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2"><Brain className="h-6 w-6 text-primary" /> AI Predictions</h1>
          <p className="text-muted-foreground text-sm">Blood demand forecasting & shortage intelligence</p>
        </div>
      </div>

      {/* KPI cards */}
      <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div variants={item}>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-xs text-muted-foreground">3-Month Demand</p>
              <p className="text-2xl font-bold text-foreground">{totalDemand}</p>
              <p className="text-[10px] text-muted-foreground">units projected</p>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-xs text-muted-foreground">3-Month Supply</p>
              <p className="text-2xl font-bold text-foreground">{totalSupply}</p>
              <p className="text-[10px] text-muted-foreground">units projected</p>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card className={criticals.length > 0 ? 'border-destructive' : ''}>
            <CardContent className="p-4 text-center">
              <p className="text-xs text-muted-foreground">Critical Alerts</p>
              <p className="text-2xl font-bold text-destructive">{criticals.length}</p>
              <p className="text-[10px] text-muted-foreground">blood groups</p>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-xs text-muted-foreground">Warnings</p>
              <p className="text-2xl font-bold text-yellow-600">{warnings.length}</p>
              <p className="text-[10px] text-muted-foreground">blood groups</p>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Alert banner */}
      {criticals.length > 0 && (
        <Card className="border-destructive bg-destructive/5">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-destructive">Critical Shortage Predicted</p>
                {criticals.map(c => (
                  <p key={c.bloodGroup} className="text-sm text-muted-foreground mt-1">
                    <strong>{c.bloodGroup}</strong>: {c.suggestion}
                  </p>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview"><BarChart3 className="h-4 w-4 mr-1" />Overview</TabsTrigger>
          <TabsTrigger value="trends"><Activity className="h-4 w-4 mr-1" />Trends</TabsTrigger>
          <TabsTrigger value="insights"><Lightbulb className="h-4 w-4 mr-1" />Smart Suggestions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Summary chart */}
          <Card>
            <CardHeader><CardTitle className="text-base">Predicted Demand vs Supply (3 Months)</CardTitle></CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer>
                  <BarChart data={summaryChart}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="bloodGroup" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="demand" fill="hsl(0, 72%, 51%)" name="Demand" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="supply" fill="hsl(142, 71%, 45%)" name="Supply" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Predictions grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {predictions.map(p => (
              <Card key={p.bloodGroup} className={p.riskLevel === 'critical' ? 'border-destructive' : p.riskLevel === 'warning' ? 'border-yellow-500' : ''}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xl font-bold">{p.bloodGroup}</span>
                    <RiskBadge level={p.riskLevel} />
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Current Demand</span><span>{p.currentDemand}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Current Supply</span><span>{p.currentSupply}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Predicted Demand</span><span className="font-medium">{p.predictedDemand3m}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Predicted Supply</span><span className="font-medium">{p.predictedSupply3m}</span></div>
                    <div className="flex justify-between items-center"><span className="text-muted-foreground">Trend</span><TrendIcon trend={p.trend} /></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Confidence</span><span>{p.confidence}%</span></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Demand vs Supply Trend</CardTitle>
                <Select value={selectedBG} onValueChange={setSelectedBG}>
                  <SelectTrigger className="w-[100px]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer>
                  <AreaChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip />
                    <Legend />
                    <ReferenceLine x="Mar 26" stroke="hsl(var(--muted-foreground))" strokeDasharray="3 3" label={{ value: 'Forecast →', position: 'top', className: 'text-xs fill-muted-foreground' }} />
                    <Area type="monotone" dataKey="demand" stroke="hsl(0, 72%, 51%)" fill="hsl(0, 72%, 51%)" fillOpacity={0.15} name="Demand" />
                    <Area type="monotone" dataKey="supply" stroke="hsl(142, 71%, 45%)" fill="hsl(142, 71%, 45%)" fillOpacity={0.15} name="Supply" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">Shaded area after Mar 26 represents AI-predicted forecast</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-3">
          {predictions
            .sort((a, b) => { const o = { critical: 0, warning: 1, normal: 2 }; return (o[a.riskLevel] ?? 2) - (o[b.riskLevel] ?? 2); })
            .map(p => (
              <Card key={p.bloodGroup} className={p.riskLevel === 'critical' ? 'border-destructive' : p.riskLevel === 'warning' ? 'border-yellow-500' : ''}>
                <CardContent className="p-4 flex items-start gap-3">
                  <div className="shrink-0 mt-0.5">
                    {p.riskLevel === 'critical' ? <AlertTriangle className="h-5 w-5 text-destructive" /> :
                     p.riskLevel === 'warning' ? <AlertTriangle className="h-5 w-5 text-yellow-500" /> :
                     <Lightbulb className="h-5 w-5 text-green-600" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold">{p.bloodGroup}</span>
                      <RiskBadge level={p.riskLevel} />
                      <TrendIcon trend={p.trend} />
                      <span className="text-xs text-muted-foreground">{p.confidence}% confidence</span>
                    </div>
                    <p className="text-sm text-foreground">{p.suggestion}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
