import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import {
  bloodInventory as initialInventory,
  donors as initialDonors,
  bloodRequests as initialRequests,
  activityLogs as initialLogs,
  BloodInventory,
  Donor,
  BloodRequest,
  ActivityLog,
} from '@/data/mockData';

// Generate 50+ donors
function generateDonors(): Donor[] {
  const names = [
    'Rajesh Kumar', 'Priya Sharma', 'Amit Patel', 'Sneha Reddy', 'Mohammed Ali', 'Kavita Singh',
    'Vikram Mehta', 'Anita Joshi', 'Sunil Verma', 'Deepa Nair', 'Rohit Gupta', 'Meera Iyer',
    'Arjun Das', 'Pooja Mishra', 'Sanjay Tiwari', 'Neha Kapoor', 'Manish Yadav', 'Ritu Agarwal',
    'Karan Malhotra', 'Sunita Choudhary', 'Ajay Pandey', 'Divya Sinha', 'Rahul Saxena', 'Swati Bhatt',
    'Naveen Rao', 'Anjali Devi', 'Prasad Kulkarni', 'Geeta Pillai', 'Vivek Chauhan', 'Rekha Tandon',
    'Arun Bhatia', 'Pallavi Deshmukh', 'Manoj Shukla', 'Seema Goyal', 'Gaurav Srivastava',
    'Lata Narayan', 'Pankaj Dubey', 'Vandana Sethi', 'Hemant Pathak', 'Radha Krishnan',
    'Abhishek Jain', 'Nandini Mukherjee', 'Tarun Bose', 'Bhavna Ahuja', 'Yogesh Thakur',
    'Shreya Banerjee', 'Deven Parikh', 'Asha Hegde', 'Nitin Wagh', 'Usha Menon',
    'Siddharth Rajan', 'Komal Purohit',
  ];
  const locations = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Ahmedabad', 'Pune', 'Kolkata', 'Jaipur', 'Lucknow'];
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const genders = ['Male', 'Female'];

  return names.map((name, i) => ({
    id: (i + 1).toString(),
    name,
    age: 22 + (i % 30),
    gender: genders[i % 2],
    bloodGroup: bloodGroups[i % 8],
    phone: `+91-98765${String(43210 + i).padStart(5, '0')}`,
    email: `${name.split(' ')[0].toLowerCase()}${i}@email.com`,
    lastDonation: `2026-0${1 + (i % 4)}-${String(1 + (i % 28)).padStart(2, '0')}`,
    location: locations[i % locations.length],
  }));
};

interface AppState {
  inventory: BloodInventory[];
  donors: Donor[];
  requests: BloodRequest[];
  logs: ActivityLog[];
  setInventory: React.Dispatch<React.SetStateAction<BloodInventory[]>>;
  setDonors: React.Dispatch<React.SetStateAction<Donor[]>>;
  setRequests: React.Dispatch<React.SetStateAction<BloodRequest[]>>;
  setLogs: React.Dispatch<React.SetStateAction<ActivityLog[]>>;
  addLog: (action: string, user: string, type: ActivityLog['type']) => void;
  approveRequest: (id: string) => void;
  rejectRequest: (id: string) => void;
}

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [inventory, setInventory] = useState<BloodInventory[]>(initialInventory);
  const [donors, setDonors] = useState<Donor[]>(generateDonors());
  const [requests, setRequests] = useState<BloodRequest[]>(initialRequests);
  const [logs, setLogs] = useState<ActivityLog[]>(initialLogs);

  const addLog = useCallback((action: string, user: string, type: ActivityLog['type']) => {
    const now = new Date();
    const timestamp = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
    setLogs(prev => [{ id: Date.now().toString(), action, user, timestamp, type }, ...prev]);
  }, []);

  const approveRequest = useCallback((id: string) => {
    setRequests(prev => prev.map(r => {
      if (r.id === id && r.status === 'Pending') {
        // Decrease inventory
        setInventory(inv => inv.map(item => {
          if (item.bloodGroup === r.bloodGroup) {
            const newUnits = Math.max(0, item.unitsAvailable - r.unitsRequired);
            const status = newUnits <= 3 ? 'critical' : newUnits <= 10 ? 'low' : 'normal';
            return { ...item, unitsAvailable: newUnits, status: status as BloodInventory['status'], lastUpdated: new Date().toISOString().split('T')[0] };
          }
          return item;
        }));
        addLog(`Blood request approved for ${r.patientName} (${r.bloodGroup}, ${r.unitsRequired} units)`, 'Admin', 'success');
        return { ...r, status: 'Approved' as const };
      }
      return r;
    }));
  }, [addLog]);

  const rejectRequest = useCallback((id: string) => {
    setRequests(prev => prev.map(r => {
      if (r.id === id && r.status === 'Pending') {
        addLog(`Blood request rejected for ${r.patientName} (${r.bloodGroup})`, 'Admin', 'warning');
        return { ...r, status: 'Rejected' as const };
      }
      return r;
    }));
  }, [addLog]);

  return (
    <AppStateContext.Provider value={{ inventory, donors, requests, logs, setInventory, setDonors, setRequests, setLogs, addLog, approveRequest, rejectRequest }}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
