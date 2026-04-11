export interface BloodInventory {
  id: string;
  bloodGroup: string;
  unitsAvailable: number;
  lastUpdated: string;
  status: 'normal' | 'low' | 'critical';
}

export interface Donor {
  id: string;
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
  phone: string;
  email: string;
  lastDonation: string;
  location: string;
}

export interface BloodRequest {
  id: string;
  patientName: string;
  bloodGroup: string;
  unitsRequired: number;
  hospital: string;
  urgency: 'Normal' | 'Emergency';
  status: 'Pending' | 'Approved' | 'Rejected';
  requestDate: string;
  requestedBy: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export const bloodInventory: BloodInventory[] = [
  { id: '1', bloodGroup: 'A+', unitsAvailable: 45, lastUpdated: '2026-04-10', status: 'normal' },
  { id: '2', bloodGroup: 'A-', unitsAvailable: 12, lastUpdated: '2026-04-10', status: 'normal' },
  { id: '3', bloodGroup: 'B+', unitsAvailable: 38, lastUpdated: '2026-04-09', status: 'normal' },
  { id: '4', bloodGroup: 'B-', unitsAvailable: 5, lastUpdated: '2026-04-11', status: 'low' },
  { id: '5', bloodGroup: 'AB+', unitsAvailable: 20, lastUpdated: '2026-04-10', status: 'normal' },
  { id: '6', bloodGroup: 'AB-', unitsAvailable: 2, lastUpdated: '2026-04-11', status: 'critical' },
  { id: '7', bloodGroup: 'O+', unitsAvailable: 60, lastUpdated: '2026-04-10', status: 'normal' },
  { id: '8', bloodGroup: 'O-', unitsAvailable: 8, lastUpdated: '2026-04-11', status: 'low' },
];

export const donors: Donor[] = [
  { id: '1', name: 'Rajesh Kumar', age: 32, gender: 'Male', bloodGroup: 'A+', phone: '+91-9876543210', email: 'rajesh@email.com', lastDonation: '2026-02-15', location: 'Mumbai' },
  { id: '2', name: 'Priya Sharma', age: 28, gender: 'Female', bloodGroup: 'O+', phone: '+91-9876543211', email: 'priya@email.com', lastDonation: '2026-01-20', location: 'Delhi' },
  { id: '3', name: 'Amit Patel', age: 35, gender: 'Male', bloodGroup: 'B+', phone: '+91-9876543212', email: 'amit@email.com', lastDonation: '2026-03-05', location: 'Ahmedabad' },
  { id: '4', name: 'Sneha Reddy', age: 26, gender: 'Female', bloodGroup: 'AB-', phone: '+91-9876543213', email: 'sneha@email.com', lastDonation: '2025-12-10', location: 'Hyderabad' },
  { id: '5', name: 'Mohammed Ali', age: 40, gender: 'Male', bloodGroup: 'O-', phone: '+91-9876543214', email: 'ali@email.com', lastDonation: '2026-03-28', location: 'Chennai' },
  { id: '6', name: 'Kavita Singh', age: 30, gender: 'Female', bloodGroup: 'A-', phone: '+91-9876543215', email: 'kavita@email.com', lastDonation: '2026-04-01', location: 'Bangalore' },
];

export const bloodRequests: BloodRequest[] = [
  { id: '1', patientName: 'Suresh Menon', bloodGroup: 'A+', unitsRequired: 2, hospital: 'City General Hospital', urgency: 'Normal', status: 'Pending', requestDate: '2026-04-11', requestedBy: 'Dr. Verma' },
  { id: '2', patientName: 'Fatima Khan', bloodGroup: 'O-', unitsRequired: 4, hospital: 'Apollo Hospital', urgency: 'Emergency', status: 'Approved', requestDate: '2026-04-10', requestedBy: 'Dr. Rao' },
  { id: '3', patientName: 'Ravi Gupta', bloodGroup: 'B+', unitsRequired: 1, hospital: 'Max Healthcare', urgency: 'Normal', status: 'Approved', requestDate: '2026-04-09', requestedBy: 'Dr. Joshi' },
  { id: '4', patientName: 'Lakshmi Nair', bloodGroup: 'AB-', unitsRequired: 3, hospital: 'Fortis Hospital', urgency: 'Emergency', status: 'Pending', requestDate: '2026-04-11', requestedBy: 'Dr. Iyer' },
  { id: '5', patientName: 'Deepak Sharma', bloodGroup: 'A-', unitsRequired: 2, hospital: 'AIIMS', urgency: 'Normal', status: 'Rejected', requestDate: '2026-04-08', requestedBy: 'Dr. Kapoor' },
];

export const activityLogs: ActivityLog[] = [
  { id: '1', action: 'Blood request approved for Fatima Khan (O-)', user: 'Admin', timestamp: '2026-04-11 09:30', type: 'success' },
  { id: '2', action: 'New donor registered: Kavita Singh', user: 'System', timestamp: '2026-04-11 08:15', type: 'info' },
  { id: '3', action: 'Low stock alert: AB- (2 units remaining)', user: 'System', timestamp: '2026-04-11 07:00', type: 'warning' },
  { id: '4', action: 'Emergency request from Fortis Hospital', user: 'Dr. Iyer', timestamp: '2026-04-11 06:45', type: 'error' },
  { id: '5', action: 'Inventory updated: O+ (+10 units)', user: 'Admin', timestamp: '2026-04-10 16:00', type: 'info' },
  { id: '6', action: 'Blood request rejected for Deepak Sharma', user: 'Admin', timestamp: '2026-04-10 14:30', type: 'warning' },
];

export const bloodStockTrends = [
  { month: 'Nov', 'A+': 40, 'O+': 55, 'B+': 30, 'AB-': 8 },
  { month: 'Dec', 'A+': 35, 'O+': 50, 'B+': 35, 'AB-': 6 },
  { month: 'Jan', 'A+': 50, 'O+': 48, 'B+': 32, 'AB-': 10 },
  { month: 'Feb', 'A+': 42, 'O+': 58, 'B+': 40, 'AB-': 4 },
  { month: 'Mar', 'A+': 48, 'O+': 62, 'B+': 36, 'AB-': 7 },
  { month: 'Apr', 'A+': 45, 'O+': 60, 'B+': 38, 'AB-': 2 },
];
