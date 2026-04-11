import { bloodBanksData } from './bloodBanksData';

export interface LiveBloodStock {
  id: string;
  bloodBankId: number;
  bloodBankName: string;
  state: string;
  district: string;
  bloodGroup: string;
  unitsAvailable: number;
  lastUpdated: string;
  status: 'available' | 'low' | 'out_of_stock';
}

export interface StockSummary {
  bloodGroup: string;
  totalUnits: number;
  banksWithStock: number;
  status: 'available' | 'low' | 'out_of_stock';
}

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// Seed-based pseudo-random for deterministic but varied data
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 49297;
  return x - Math.floor(x);
}

function generateTimestamp(hoursAgo: number): string {
  const d = new Date();
  d.setHours(d.getHours() - hoursAgo);
  return d.toISOString();
}

// Generate realistic stock data linked to existing blood banks
function generateLiveStock(refreshSeed?: number): LiveBloodStock[] {
  const seed = refreshSeed ?? Math.floor(Date.now() / 3600000); // changes every hour
  const stock: LiveBloodStock[] = [];
  let idCounter = 1;

  // Use operational blood banks only
  const operational = bloodBanksData.filter(b => b.status === 'Operational');

  operational.forEach((bank, bankIdx) => {
    // Each bank has stock for 4-8 random blood groups
    const groupCount = 4 + Math.floor(seededRandom(seed + bankIdx * 100) * 5);
    const shuffled = [...bloodGroups].sort((a, b) => seededRandom(seed + bankIdx + a.charCodeAt(0)) - 0.5);
    const groups = shuffled.slice(0, groupCount);

    groups.forEach((bg, gi) => {
      const r = seededRandom(seed + bankIdx * 10 + gi);
      // 15% chance out of stock, 25% low, 60% available
      let units: number;
      if (r < 0.15) {
        units = 0;
      } else if (r < 0.40) {
        units = Math.floor(seededRandom(seed + bankIdx * 20 + gi) * 5) + 1;
      } else {
        units = Math.floor(seededRandom(seed + bankIdx * 30 + gi) * 45) + 6;
      }

      const hoursAgo = Math.floor(seededRandom(seed + bankIdx * 40 + gi) * 12);

      stock.push({
        id: `ls-${idCounter++}`,
        bloodBankId: bank.id,
        bloodBankName: bank.name,
        state: bank.state,
        district: bank.district,
        bloodGroup: bg,
        unitsAvailable: units,
        lastUpdated: generateTimestamp(hoursAgo),
        status: units === 0 ? 'out_of_stock' : units <= 5 ? 'low' : 'available',
      });
    });
  });

  return stock;
}

// Singleton with auto-refresh simulation
let cachedStock: LiveBloodStock[] | null = null;
let lastGenTime = 0;
const REFRESH_INTERVAL = 300000; // 5 minutes for demo

export function getLiveStock(): LiveBloodStock[] {
  const now = Date.now();
  if (!cachedStock || now - lastGenTime > REFRESH_INTERVAL) {
    cachedStock = generateLiveStock();
    lastGenTime = now;
  }
  return cachedStock;
}

export function refreshLiveStock(): LiveBloodStock[] {
  cachedStock = generateLiveStock(Math.floor(Date.now() / 1000));
  lastGenTime = Date.now();
  return cachedStock;
}

export function getStockSummary(): StockSummary[] {
  const stock = getLiveStock();
  return bloodGroups.map(bg => {
    const items = stock.filter(s => s.bloodGroup === bg);
    const totalUnits = items.reduce((sum, s) => sum + s.unitsAvailable, 0);
    const banksWithStock = items.filter(s => s.unitsAvailable > 0).length;
    return {
      bloodGroup: bg,
      totalUnits,
      banksWithStock,
      status: totalUnits === 0 ? 'out_of_stock' as const : totalUnits < 20 ? 'low' as const : 'available' as const,
    };
  });
}

export function getCriticalShortages(): { bloodGroup: string; totalUnits: number; banksAffected: number }[] {
  const summary = getStockSummary();
  return summary
    .filter(s => s.status === 'out_of_stock' || s.status === 'low')
    .map(s => ({
      bloodGroup: s.bloodGroup,
      totalUnits: s.totalUnits,
      banksAffected: s.banksWithStock,
    }));
}

export function getTopAvailableBanks(limit = 10): { name: string; state: string; totalUnits: number; groupCount: number }[] {
  const stock = getLiveStock();
  const bankMap = new Map<number, { name: string; state: string; totalUnits: number; groups: Set<string> }>();

  stock.forEach(s => {
    if (!bankMap.has(s.bloodBankId)) {
      bankMap.set(s.bloodBankId, { name: s.bloodBankName, state: s.state, totalUnits: 0, groups: new Set() });
    }
    const entry = bankMap.get(s.bloodBankId)!;
    entry.totalUnits += s.unitsAvailable;
    if (s.unitsAvailable > 0) entry.groups.add(s.bloodGroup);
  });

  return Array.from(bankMap.values())
    .map(b => ({ name: b.name, state: b.state, totalUnits: b.totalUnits, groupCount: b.groups.size }))
    .sort((a, b) => b.totalUnits - a.totalUnits)
    .slice(0, limit);
}

export function searchStock(query: string, filters?: { bloodGroup?: string; state?: string; availableOnly?: boolean }): LiveBloodStock[] {
  let results = getLiveStock();
  const q = query.toLowerCase().trim();

  if (q) {
    results = results.filter(s =>
      s.bloodBankName.toLowerCase().includes(q) ||
      s.district.toLowerCase().includes(q) ||
      s.state.toLowerCase().includes(q) ||
      s.bloodGroup.toLowerCase() === q
    );
  }
  if (filters?.bloodGroup) results = results.filter(s => s.bloodGroup === filters.bloodGroup);
  if (filters?.state) results = results.filter(s => s.state === filters.state);
  if (filters?.availableOnly) results = results.filter(s => s.unitsAvailable > 0);

  return results;
}

export { bloodGroups as allBloodGroups };
