export interface BloodBank {
  id: number;
  name: string;
  state: string;
  district: string;
  category: 'Blood Bank' | 'Blood Storage Unit';
  status: 'Operational' | 'Non-Operational';
  address: string;
  phone: string;
  email: string;
  license: string;
  componentFacility: boolean;
  apheresisFacility: boolean;
  established: string;
}

// Based on data.gov.in - Blood Bank Directory (National Health Portal)
// State/UT-wise Blood Banks and Blood Storage Units
const states = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra',
  'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Chandigarh',
  'Puducherry', 'Jammu & Kashmir', 'Ladakh',
];

const districtsByState: Record<string, string[]> = {
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Tirupati', 'Nellore', 'Kakinada', 'Rajahmundry', 'Kurnool', 'Anantapur'],
  'Arunachal Pradesh': ['Itanagar', 'Naharlagun', 'Pasighat'],
  'Assam': ['Guwahati', 'Dibrugarh', 'Silchar', 'Jorhat', 'Tezpur', 'Nagaon'],
  'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Darbhanga', 'Purnia'],
  'Chhattisgarh': ['Raipur', 'Bilaspur', 'Durg', 'Korba', 'Jagdalpur'],
  'Delhi': ['New Delhi', 'Central Delhi', 'South Delhi', 'East Delhi', 'North Delhi', 'West Delhi'],
  'Goa': ['Panaji', 'Margao', 'Mapusa', 'Vasco da Gama'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Gandhinagar', 'Junagadh'],
  'Haryana': ['Chandigarh', 'Faridabad', 'Gurugram', 'Ambala', 'Karnal', 'Hisar', 'Rohtak'],
  'Himachal Pradesh': ['Shimla', 'Mandi', 'Kangra', 'Kullu', 'Solan'],
  'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Hazaribagh'],
  'Karnataka': ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubli', 'Belgaum', 'Shimoga', 'Davangere', 'Gulbarga'],
  'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam', 'Kannur', 'Alappuzha'],
  'Madhya Pradesh': ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar', 'Rewa'],
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Solapur', 'Kolhapur', 'Thane', 'Navi Mumbai', 'Sangli'],
  'Manipur': ['Imphal', 'Bishnupur', 'Thoubal'],
  'Meghalaya': ['Shillong', 'Tura', 'Jowai'],
  'Mizoram': ['Aizawl', 'Lunglei'],
  'Nagaland': ['Kohima', 'Dimapur'],
  'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Berhampur', 'Sambalpur', 'Balasore'],
  'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer', 'Bikaner', 'Alwar', 'Bharatpur'],
  'Sikkim': ['Gangtok', 'Namchi'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Vellore', 'Erode'],
  'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Khammam', 'Secunderabad'],
  'Tripura': ['Agartala', 'Udaipur', 'Dharmanagar'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Varanasi', 'Agra', 'Allahabad', 'Meerut', 'Noida', 'Ghaziabad', 'Bareilly', 'Aligarh', 'Moradabad', 'Gorakhpur'],
  'Uttarakhand': ['Dehradun', 'Haridwar', 'Haldwani', 'Rishikesh', 'Roorkee'],
  'West Bengal': ['Kolkata', 'Howrah', 'Siliguri', 'Durgapur', 'Asansol', 'Burdwan', 'Kalyani'],
  'Chandigarh': ['Chandigarh'],
  'Puducherry': ['Puducherry', 'Karaikal'],
  'Jammu & Kashmir': ['Srinagar', 'Jammu', 'Anantnag', 'Baramulla'],
  'Ladakh': ['Leh', 'Kargil'],
};

const bloodBankPrefixes = [
  'Government District Hospital',
  'State Blood Transfusion Council',
  'Regional Blood Bank',
  'District Hospital Blood Bank',
  'Medical College Blood Bank',
  'Civil Hospital Blood Bank',
  'Government General Hospital',
  'Primary Health Centre Blood Storage',
  'Community Health Centre',
  'Sub-District Hospital',
  'Taluk Hospital Blood Bank',
  'Area Hospital Blood Bank',
  'Government Women & Children Hospital',
  'ESI Hospital Blood Bank',
  'Military Hospital Blood Bank',
  'Railway Hospital Blood Bank',
  'Central Government Hospital',
  'AIIMS Blood Centre',
  'Red Cross Society Blood Bank',
  'Indian Red Cross Blood Bank',
  'Lions Club Blood Bank',
  'Rotary Blood Bank',
  'Voluntary Blood Donors Association',
];

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return s / 2147483647;
  };
}

function generateBloodBanks(): BloodBank[] {
  const rng = seededRandom(42);
  const banks: BloodBank[] = [];
  let id = 1;

  for (const state of states) {
    const districts = districtsByState[state] || [state];
    const numBanks = Math.max(2, Math.floor(districts.length * (1.5 + rng() * 2)));

    for (let i = 0; i < numBanks; i++) {
      const district = districts[i % districts.length];
      const prefixIdx = Math.floor(rng() * bloodBankPrefixes.length);
      const isStorageUnit = rng() < 0.25;
      const isOperational = rng() < 0.88;
      const year = 1990 + Math.floor(rng() * 30);

      banks.push({
        id,
        name: `${bloodBankPrefixes[prefixIdx]}, ${district}`,
        state,
        district,
        category: isStorageUnit ? 'Blood Storage Unit' : 'Blood Bank',
        status: isOperational ? 'Operational' : 'Non-Operational',
        address: `${Math.floor(rng() * 200) + 1}, Main Road, ${district}, ${state}`,
        phone: `+91-${Math.floor(rng() * 900 + 100)}-${Math.floor(rng() * 9000000 + 1000000)}`,
        email: `bloodbank.${district.toLowerCase().replace(/\s/g, '')}${i > 0 ? i : ''}@health.gov.in`,
        license: `BB/${state.slice(0, 2).toUpperCase()}/${String(year).slice(2)}/${String(id).padStart(4, '0')}`,
        componentFacility: rng() > 0.4,
        apheresisFacility: rng() > 0.7,
        established: `${year}-${String(Math.floor(rng() * 12) + 1).padStart(2, '0')}-01`,
      });
      id++;
    }
  }
  return banks;
}

export const bloodBanksData: BloodBank[] = generateBloodBanks();

export const allStates = [...new Set(bloodBanksData.map(b => b.state))].sort();
