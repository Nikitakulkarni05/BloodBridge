import { SidebarTrigger } from '@/components/ui/sidebar';
import { useAuth } from '@/contexts/AuthContext';
import { useAppState } from '@/contexts/AppStateContext';
import { Bell, Search, Moon, Sun, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export function TopNav() {
  const { user } = useAuth();
  const { inventory, donors, requests } = useAppState();
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const toggleDark = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  // Click outside to close
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const q = searchQuery.toLowerCase();
  const matchedInventory = q ? inventory.filter(i => i.bloodGroup.toLowerCase().includes(q)) : [];
  const matchedDonors = q ? donors.filter(d => d.name.toLowerCase().includes(q) || d.bloodGroup.toLowerCase().includes(q)).slice(0, 5) : [];
  const matchedRequests = q ? requests.filter(r => r.patientName.toLowerCase().includes(q) || r.bloodGroup.toLowerCase().includes(q)).slice(0, 5) : [];
  const hasResults = matchedInventory.length + matchedDonors.length + matchedRequests.length > 0;

  const notifications = [
    ...inventory.filter(i => i.status === 'critical').map(i => ({ text: `Critical: ${i.bloodGroup} only ${i.unitsAvailable} units`, type: 'error' as const })),
    ...inventory.filter(i => i.status === 'low').map(i => ({ text: `Low stock: ${i.bloodGroup} (${i.unitsAvailable} units)`, type: 'warning' as const })),
    ...requests.filter(r => r.urgency === 'Emergency' && r.status === 'Pending').map(r => ({ text: `Emergency request: ${r.patientName} needs ${r.bloodGroup}`, type: 'error' as const })),
  ];

  return (
    <header className="h-14 border-b border-border bg-card flex items-center px-4 gap-4">
      <SidebarTrigger />

      <div className="flex-1 max-w-md relative" ref={searchRef}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search donors, requests, inventory..."
            className="pl-9 h-9 bg-muted/50 border-0"
            value={searchQuery}
            onChange={e => { setSearchQuery(e.target.value); setShowResults(true); }}
            onFocus={() => setShowResults(true)}
          />
          {searchQuery && (
            <button onClick={() => { setSearchQuery(''); setShowResults(false); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {showResults && searchQuery && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-lg shadow-lg z-50 max-h-80 overflow-auto">
            {!hasResults && <p className="p-4 text-sm text-muted-foreground text-center">No results found</p>}
            {matchedInventory.length > 0 && (
              <div className="p-2">
                <p className="text-xs font-medium text-muted-foreground px-2 pb-1">Inventory</p>
                {matchedInventory.map(i => (
                  <button key={i.id} className="w-full text-left px-3 py-2 rounded-md hover:bg-muted/50 flex items-center justify-between text-sm" onClick={() => { navigate('/inventory'); setShowResults(false); setSearchQuery(''); }}>
                    <span className="font-medium">{i.bloodGroup}</span>
                    <span className="text-muted-foreground">{i.unitsAvailable} units</span>
                  </button>
                ))}
              </div>
            )}
            {matchedDonors.length > 0 && (
              <div className="p-2 border-t border-border">
                <p className="text-xs font-medium text-muted-foreground px-2 pb-1">Donors</p>
                {matchedDonors.map(d => (
                  <button key={d.id} className="w-full text-left px-3 py-2 rounded-md hover:bg-muted/50 flex items-center justify-between text-sm" onClick={() => { navigate(`/donors/${d.id}`); setShowResults(false); setSearchQuery(''); }}>
                    <span className="font-medium">{d.name}</span>
                    <Badge variant="secondary" className="font-mono text-[10px]">{d.bloodGroup}</Badge>
                  </button>
                ))}
              </div>
            )}
            {matchedRequests.length > 0 && (
              <div className="p-2 border-t border-border">
                <p className="text-xs font-medium text-muted-foreground px-2 pb-1">Requests</p>
                {matchedRequests.map(r => (
                  <button key={r.id} className="w-full text-left px-3 py-2 rounded-md hover:bg-muted/50 flex items-center justify-between text-sm" onClick={() => { navigate('/requests'); setShowResults(false); setSearchQuery(''); }}>
                    <span className="font-medium">{r.patientName}</span>
                    <Badge className="text-[10px]" variant={r.status === 'Pending' ? 'outline' : 'secondary'}>{r.status}</Badge>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <Button variant="ghost" size="icon" onClick={toggleDark}>
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        <div className="relative">
          <Button variant="ghost" size="icon" onClick={() => setShowNotifications(!showNotifications)}>
            <Bell className="h-4 w-4" />
            {notifications.length > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full animate-pulse-blood" />}
          </Button>
          {showNotifications && (
            <div className="absolute right-0 top-full mt-1 w-80 bg-card border border-border rounded-lg shadow-lg z-50">
              <div className="p-3 border-b border-border">
                <p className="text-sm font-medium">Notifications ({notifications.length})</p>
              </div>
              <div className="max-h-60 overflow-auto">
                {notifications.length === 0 ? (
                  <p className="p-4 text-sm text-muted-foreground text-center">No notifications</p>
                ) : (
                  notifications.map((n, i) => (
                    <div key={i} className="px-3 py-2 border-b border-border last:border-0 flex items-start gap-2">
                      <div className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0 ${n.type === 'error' ? 'bg-emergency' : 'bg-warning'}`} />
                      <p className="text-sm">{n.text}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 pl-3 border-l border-border">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-xs font-semibold text-primary">{user?.name?.[0] || 'U'}</span>
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium leading-tight">{user?.name}</p>
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 capitalize">{user?.role}</Badge>
          </div>
        </div>
      </div>
    </header>
  );
}
