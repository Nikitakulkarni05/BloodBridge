import { useState, useMemo, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion } from 'framer-motion';
import { MapPin, Navigation, Search, Filter, Crosshair, Star, Clock, Route } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { bloodBanksData, allStates } from '@/data/bloodBanksData';
import { getLiveStock } from '@/data/liveStockData';
import { useAppState } from '@/contexts/AppStateContext';
import {
  cityCoordinates, getCoordinatesForDistrict, DEFAULT_LOCATION,
  haversineDistance, estimateTravelTime,
} from '@/data/coordinatesData';

// Fix Leaflet default icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const bankIcon = new L.Icon({ iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png', shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png', iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41] });
const donorIcon = new L.Icon({ iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png', shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png', iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41] });
const bestIcon = new L.Icon({ iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png', shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png', iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41] });
const userIcon = new L.Icon({ iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-gold.png', shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png', iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41] });

function FlyTo({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => { map.flyTo(center, 11, { duration: 1.5 }); }, [center, map]);
  return null;
}

interface MapSource {
  id: string;
  name: string;
  type: 'bank' | 'donor';
  lat: number;
  lng: number;
  distance: number;
  travelTime: string;
  bloodGroups: string[];
  units: number;
  state: string;
  district: string;
  isBest?: boolean;
}

export default function MapPage() {
  const { donors } = useAppState();
  const stock = getLiveStock();
  const [search, setSearch] = useState('');
  const [bgFilter, setBgFilter] = useState('all');
  const [sourceType, setSourceType] = useState<'all' | 'bank' | 'donor'>('all');
  const [availableOnly, setAvailableOnly] = useState(true);
  const [userLocation, setUserLocation] = useState(DEFAULT_LOCATION);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showRoute, setShowRoute] = useState<string | null>(null);
  const [cityInput, setCityInput] = useState('New Delhi');
  const listRef = useRef<HTMLDivElement>(null);

  // Build sources with distances
  const sources: MapSource[] = useMemo(() => {
    const result: MapSource[] = [];
    const districtCounters: Record<string, number> = {};

    // Blood banks
    const opBanks = bloodBanksData.filter(b => b.status === 'Operational');
    opBanks.forEach(bank => {
      const key = bank.district;
      districtCounters[key] = (districtCounters[key] || 0) + 1;
      const coords = getCoordinatesForDistrict(bank.district, districtCounters[key]);
      const bankStock = stock.filter(s => s.bloodBankId === bank.id && s.unitsAvailable > 0);
      const dist = haversineDistance(userLocation.lat, userLocation.lng, coords.lat, coords.lng);
      result.push({
        id: `bank-${bank.id}`,
        name: bank.name,
        type: 'bank',
        lat: coords.lat,
        lng: coords.lng,
        distance: dist,
        travelTime: estimateTravelTime(dist),
        bloodGroups: bankStock.map(s => s.bloodGroup),
        units: bankStock.reduce((s, i) => s + i.unitsAvailable, 0),
        state: bank.state,
        district: bank.district,
      });
    });

    // Donors
    donors.forEach((donor, i) => {
      const coords = getCoordinatesForDistrict(donor.location, i);
      const dist = haversineDistance(userLocation.lat, userLocation.lng, coords.lat, coords.lng);
      result.push({
        id: `donor-${donor.id}`,
        name: donor.name,
        type: 'donor',
        lat: coords.lat,
        lng: coords.lng,
        distance: dist,
        travelTime: estimateTravelTime(dist),
        bloodGroups: [donor.bloodGroup],
        units: 1,
        state: donor.location,
        district: donor.location,
      });
    });

    return result.sort((a, b) => a.distance - b.distance);
  }, [userLocation, donors, stock]);

  // Apply filters
  const filtered = useMemo(() => {
    let res = sources;
    if (search) {
      const q = search.toLowerCase();
      res = res.filter(s => s.name.toLowerCase().includes(q) || s.district.toLowerCase().includes(q) || s.state.toLowerCase().includes(q));
    }
    if (bgFilter !== 'all') res = res.filter(s => s.bloodGroups.includes(bgFilter));
    if (sourceType !== 'all') res = res.filter(s => s.type === sourceType);
    if (availableOnly) res = res.filter(s => s.units > 0);
    return res;
  }, [sources, search, bgFilter, sourceType, availableOnly]);

  // Mark best
  const displayed = useMemo(() => {
    if (filtered.length === 0) return [];
    const copy = [...filtered];
    copy[0] = { ...copy[0], isBest: true };
    return copy.slice(0, 100); // limit for perf
  }, [filtered]);

  const handleUseLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => alert('Location unavailable. Using default.')
      );
    }
  };

  const handleCitySearch = () => {
    const coords = cityCoordinates[cityInput];
    if (coords) setUserLocation(coords);
    else {
      const match = Object.keys(cityCoordinates).find(c => c.toLowerCase().includes(cityInput.toLowerCase()));
      if (match) setUserLocation(cityCoordinates[match]);
    }
  };

  const routePoints: [number, number][] | null = showRoute
    ? (() => {
        const src = displayed.find(s => s.id === showRoute);
        return src ? [[userLocation.lat, userLocation.lng], [src.lat, src.lng]] : null;
      })()
    : null;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Location Intelligence</h1>
          <p className="text-muted-foreground text-sm">Find nearest blood banks & donors on the map</p>
        </div>
      </div>

      {/* Location bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Your City</label>
              <div className="flex gap-2">
                <Input value={cityInput} onChange={e => setCityInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleCitySearch()} placeholder="Enter city..." />
                <Button size="sm" onClick={handleCitySearch}><Navigation className="h-4 w-4" /></Button>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={handleUseLocation}><Crosshair className="h-4 w-4 mr-1" /> Use GPS</Button>
            <div className="flex-1 min-w-[200px]">
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Search</label>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input className="pl-8" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search banks or donors..." />
              </div>
            </div>
            <Select value={bgFilter} onValueChange={setBgFilter}>
              <SelectTrigger className="w-[100px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Groups</SelectItem>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={sourceType} onValueChange={v => setSourceType(v as any)}>
              <SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                <SelectItem value="bank">Blood Banks</SelectItem>
                <SelectItem value="donor">Donors</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Switch checked={availableOnly} onCheckedChange={setAvailableOnly} />
              <span className="text-xs text-muted-foreground">Available only</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4" style={{ height: '600px' }}>
        {/* Sidebar list */}
        <div ref={listRef} className="lg:col-span-1 overflow-y-auto space-y-2 pr-1">
          <p className="text-xs text-muted-foreground font-medium">{displayed.length} results found</p>
          {displayed.slice(0, 30).map(src => (
            <Card
              key={src.id}
              className={`cursor-pointer transition-all hover:shadow-md ${selectedId === src.id ? 'ring-2 ring-primary' : ''} ${src.isBest ? 'border-green-500 border-2' : ''}`}
              onClick={() => { setSelectedId(src.id); setShowRoute(null); }}
            >
              <CardContent className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      {src.isBest && <Star className="h-3.5 w-3.5 text-green-600 fill-green-600 shrink-0" />}
                      <p className="font-medium text-sm truncate">{src.name}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">{src.district}, {src.state}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {src.bloodGroups.slice(0, 4).map(g => <Badge key={g} variant="outline" className="text-[10px] px-1 py-0">{g}</Badge>)}
                      {src.bloodGroups.length > 4 && <Badge variant="outline" className="text-[10px] px-1 py-0">+{src.bloodGroups.length - 4}</Badge>}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <Badge variant={src.type === 'bank' ? 'default' : 'secondary'} className="text-[10px] mb-1">{src.type === 'bank' ? 'Bank' : 'Donor'}</Badge>
                    <p className="text-xs font-semibold">{src.distance.toFixed(1)} km</p>
                    <p className="text-[10px] text-muted-foreground flex items-center gap-0.5 justify-end"><Clock className="h-3 w-3" />{src.travelTime}</p>
                    {src.type === 'bank' && <p className="text-[10px] text-muted-foreground">{src.units} units</p>}
                  </div>
                </div>
                {selectedId === src.id && (
                  <div className="mt-2 pt-2 border-t flex gap-2">
                    <Button size="sm" variant="outline" className="text-xs h-7" onClick={e => { e.stopPropagation(); setShowRoute(src.id); }}>
                      <Route className="h-3 w-3 mr-1" /> Show Route
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Map */}
        <div className="lg:col-span-2 rounded-xl overflow-hidden border">
          <MapContainer center={[userLocation.lat, userLocation.lng]} zoom={10} className="h-full w-full" style={{ minHeight: '500px' }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <FlyTo center={[userLocation.lat, userLocation.lng]} />

            {/* User marker */}
            <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
              <Popup><strong>Your Location</strong></Popup>
            </Marker>

            {/* Source markers */}
            {displayed.map(src => (
              <Marker
                key={src.id}
                position={[src.lat, src.lng]}
                icon={src.isBest ? bestIcon : src.type === 'bank' ? bankIcon : donorIcon}
                eventHandlers={{ click: () => setSelectedId(src.id) }}
              >
                <Popup>
                  <div className="text-sm">
                    <strong>{src.name}</strong>
                    {src.isBest && <span className="ml-1 text-green-600">⭐ Recommended</span>}
                    <br />{src.district}, {src.state}
                    <br />Distance: <strong>{src.distance.toFixed(1)} km</strong> • {src.travelTime}
                    <br />Groups: {src.bloodGroups.join(', ')}
                    {src.type === 'bank' && <><br />Units: {src.units}</>}
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Route line */}
            {routePoints && <Polyline positions={routePoints} pathOptions={{ color: 'hsl(0, 72%, 51%)', weight: 3, dashArray: '10, 6' }} />}
          </MapContainer>
        </div>
      </div>
    </motion.div>
  );
}
