// Default bcrypt hashes:
// 'password123': $2a$10$fS9FD17L4DRC0zruJwFg4eVa.A7cmD18KlY.EnLuxNtAkXCr8Ju8O
// 'admin123':    $2a$10$xVEIB2bcvCMB7ctGpQRti.3wPYGYAq2rf2W4pGByWiyoej5RqzbK.
const DEFAULT_USER_PW_HASH = "$2a$10$fS9FD17L4DRC0zruJwFg4eVa.A7cmD18KlY.EnLuxNtAkXCr8Ju8O";
const DEFAULT_ADMIN_PW_HASH = "$2a$10$xVEIB2bcvCMB7ctGpQRti.3wPYGYAq2rf2W4pGByWiyoej5RqzbK.";

let users = [
  {
    id: "usr_donor_1",
    _id: "usr_donor_1",
    name: "The Grand Bistro & Banquet",
    email: "bistro@example.com",
    password: DEFAULT_USER_PW_HASH,
    role: "donor",
    organizationType: "Restaurant",
    phone: "+91 98765 43210",
    location: {
      address: "MG Road, Central Commercial District, Bengaluru",
      lat: 12.9716,
      lng: 77.5946
    },
    verified: true,
    donatedCount: 28,
    totalKgDonated: 1420,
    lastLogin: new Date(Date.now() - 25 * 60000).toISOString(),
    loginCount: 14
  },
  {
    id: "usr_donor_2",
    _id: "usr_donor_2",
    name: "FreshMart Hypermarket",
    email: "freshmart@example.com",
    password: DEFAULT_USER_PW_HASH,
    role: "donor",
    organizationType: "Supermarket",
    phone: "+91 98450 11223",
    location: {
      address: "Koramangala 4th Block, Bengaluru",
      lat: 12.9352,
      lng: 77.6245
    },
    verified: true,
    donatedCount: 45,
    totalKgDonated: 2800,
    lastLogin: new Date(Date.now() - 120 * 60000).toISOString(),
    loginCount: 32
  },
  {
    id: "usr_ngo_1",
    _id: "usr_ngo_1",
    name: "City Hope Children's Shelter",
    email: "cityhope@ngo.org",
    password: DEFAULT_USER_PW_HASH,
    role: "ngo",
    organizationType: "Shelter & Child Care",
    phone: "+91 91234 56789",
    location: {
      address: "Shivajinagar Community Road, Bengaluru",
      lat: 12.9850,
      lng: 77.6050
    },
    acceptedCategories: ["Cooked Meals", "Bakery & Dairy", "Packaged Goods"],
    dailyDemandCapacity: 80,
    hasColdStorage: true,
    reliabilityRating: 4.9,
    verified: true,
    mealsReceived: 3450,
    lastLogin: new Date(Date.now() - 55 * 60000).toISOString(),
    loginCount: 21
  },
  {
    id: "usr_ngo_2",
    _id: "usr_ngo_2",
    name: "Grace Elder Haven",
    email: "grace@eldercare.org",
    password: DEFAULT_USER_PW_HASH,
    role: "ngo",
    organizationType: "Old Age Home",
    phone: "+91 97890 12345",
    location: {
      address: "Wilson Garden 10th Cross, Bengaluru",
      lat: 12.9450,
      lng: 77.6150
    },
    acceptedCategories: ["Cooked Meals", "Dry Rations"],
    dailyDemandCapacity: 50,
    hasColdStorage: false,
    reliabilityRating: 4.7,
    verified: true,
    mealsReceived: 1820,
    lastLogin: new Date(Date.now() - 360 * 60000).toISOString(),
    loginCount: 8
  },
  {
    id: "usr_ngo_3",
    _id: "usr_ngo_3",
    name: "Community Harvest Food Kitchen",
    email: "harvest@community.org",
    password: DEFAULT_USER_PW_HASH,
    role: "ngo",
    organizationType: "Community Kitchen",
    phone: "+91 99001 22334",
    location: {
      address: "Basavanagudi Market Circle, Bengaluru",
      lat: 12.9420,
      lng: 77.5750
    },
    acceptedCategories: ["Cooked Meals", "Fresh Produce", "Bakery & Dairy", "Dry Rations"],
    dailyDemandCapacity: 150,
    hasColdStorage: true,
    reliabilityRating: 4.8,
    verified: true,
    mealsReceived: 6200,
    lastLogin: new Date(Date.now() - 240 * 60000).toISOString(),
    loginCount: 19
  },
  {
    id: "usr_driver_1",
    _id: "usr_driver_1",
    name: "Rahul Verma (Eco-Van Transit)",
    email: "rahul.transit@smartsurplus.org",
    password: DEFAULT_USER_PW_HASH,
    role: "volunteer",
    organizationType: "Volunteer Logistics",
    phone: "+91 98111 22334",
    vehicleType: "Insulated Van (Cold Chain Capable)",
    vehiclePlate: "KA-01-MJ-4021",
    currentLocation: { lat: 12.9750, lng: 77.6000 },
    verified: true,
    lastLogin: new Date(Date.now() - 10 * 60000).toISOString(),
    loginCount: 47
  },
  {
    id: "usr_admin_1",
    _id: "usr_admin_1",
    name: "SmartSurplus Central Admin",
    email: "admin@smartsurplus.ai",
    password: DEFAULT_ADMIN_PW_HASH,
    role: "admin",
    organizationType: "Platform Administration",
    phone: "+91 80 4000 9000",
    verified: true,
    lastLogin: new Date(Date.now() - 5 * 60000).toISOString(),
    loginCount: 12
  }
];

let surplusResources = [
  {
    id: "res_001",
    _id: "res_001",
    title: "Surplus Gourmet Buffet Meals (Veg Biryani, Paneer Butter Masala & Roti)",
    category: "Cooked Meals",
    quantity: 50,
    unit: "portions",
    approxWeightKg: 25,
    donorId: "usr_donor_1",
    donorName: "The Grand Bistro & Banquet",
    donorPhone: "+91 98765 43210",
    donorLocation: {
      address: "MG Road, Central Commercial District, Bengaluru",
      lat: 12.9716,
      lng: 77.5946
    },
    pickupWindow: {
      start: new Date(Date.now() + 30 * 60000).toISOString(),
      end: new Date(Date.now() + 3.5 * 3600000).toISOString()
    },
    expiryHours: 3.5,
    isPerishable: true,
    storageNeeded: "Thermal / Cold insulated container",
    specialInstructions: "Prepared at 1:30 PM for lunch conference. Maintained in insulated food warmers. Hot and sanitary.",
    status: "AVAILABLE", // AVAILABLE, MATCHED, CLAIMED, IN_TRANSIT, DELIVERED
    matchedNgoId: null,
    matchedNgoName: null,
    aiMatchScore: 97.5,
    createdAt: new Date().toISOString()
  },
  {
    id: "res_002",
    _id: "res_002",
    title: "Fresh Hydroponic Greens, Tomatoes & Bell Peppers",
    category: "Fresh Produce",
    quantity: 40,
    unit: "kg",
    approxWeightKg: 40,
    donorId: "usr_donor_2",
    donorName: "FreshMart Hypermarket",
    donorPhone: "+91 98450 11223",
    donorLocation: {
      address: "Koramangala 4th Block, Bengaluru",
      lat: 12.9352,
      lng: 77.6245
    },
    pickupWindow: {
      start: new Date(Date.now() + 60 * 60000).toISOString(),
      end: new Date(Date.now() + 18 * 3600000).toISOString()
    },
    expiryHours: 24.0,
    isPerishable: true,
    storageNeeded: "Dry & cool ventilated",
    specialInstructions: "Grade A surplus produce from morning display rotation. Uncut and crisp.",
    status: "MATCHED",
    matchedNgoId: "usr_ngo_3",
    matchedNgoName: "Community Harvest Food Kitchen",
    aiMatchScore: 94.2,
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString()
  },
  {
    id: "res_003",
    _id: "res_003",
    title: "Fresh Baked Sourdough Loaves, Buns & Croissants",
    category: "Bakery & Dairy",
    quantity: 65,
    unit: "packs",
    approxWeightKg: 32,
    donorId: "usr_donor_1",
    donorName: "The Grand Bistro & Banquet",
    donorPhone: "+91 98765 43210",
    donorLocation: {
      address: "MG Road, Central Commercial District, Bengaluru",
      lat: 12.9716,
      lng: 77.5946
    },
    pickupWindow: {
      start: new Date(Date.now() + 15 * 60000).toISOString(),
      end: new Date(Date.now() + 8 * 3600000).toISOString()
    },
    expiryHours: 8.0,
    isPerishable: true,
    storageNeeded: "Dry / Room Temp",
    specialInstructions: "Individually paper wrapped. Baked this morning at 6 AM.",
    status: "CLAIMED",
    matchedNgoId: "usr_ngo_1",
    matchedNgoName: "City Hope Children's Shelter",
    aiMatchScore: 92.8,
    createdAt: new Date(Date.now() - 3 * 3600000).toISOString()
  },
  {
    id: "res_004",
    _id: "res_004",
    title: "Fortified Rice, Toor Dal & Cooking Oil Bundles",
    category: "Dry Rations",
    quantity: 120,
    unit: "kg",
    approxWeightKg: 120,
    donorId: "usr_donor_2",
    donorName: "FreshMart Hypermarket",
    donorPhone: "+91 98450 11223",
    donorLocation: {
      address: "Koramangala 4th Block, Bengaluru",
      lat: 12.9352,
      lng: 77.6245
    },
    pickupWindow: {
      start: new Date(Date.now() - 24 * 3600000).toISOString(),
      end: new Date(Date.now() + 72 * 3600000).toISOString()
    },
    expiryHours: 720.0,
    isPerishable: false,
    storageNeeded: "Dry storage",
    specialInstructions: "Sealed manufacturer surplus packages.",
    status: "DELIVERED",
    matchedNgoId: "usr_ngo_2",
    matchedNgoName: "Grace Elder Haven",
    aiMatchScore: 89.1,
    createdAt: new Date(Date.now() - 24 * 3600000).toISOString()
  }
];

let deliveries = [
  {
    id: "del_101",
    _id: "del_101",
    resourceId: "res_003",
    resourceTitle: "Fresh Baked Sourdough Loaves, Buns & Croissants",
    quantity: "65 packs (~32 kg)",
    category: "Bakery & Dairy",
    donor: {
      id: "usr_donor_1",
      name: "The Grand Bistro & Banquet",
      email: "bistro@example.com",
      address: "MG Road, Bengaluru",
      lat: 12.9716,
      lng: 77.5946,
      phone: "+91 98765 43210"
    },
    recipient: {
      id: "usr_ngo_1",
      name: "City Hope Children's Shelter",
      email: "cityhope@ngo.org",
      address: "Shivajinagar Community Road, Bengaluru",
      lat: 12.9850,
      lng: 77.6050,
      phone: "+91 91234 56789"
    },
    transporter: {
      id: "usr_driver_1",
      name: "Rahul Verma (Eco-Van Transit)",
      phone: "+91 98111 22334",
      vehiclePlate: "KA-01-MJ-4021"
    },
    currentStatus: "IN_TRANSIT", // SCHEDULED -> EN_ROUTE_PICKUP -> COLLECTED -> IN_TRANSIT -> DELIVERED
    statusTimeline: [
      { status: "SCHEDULED", timestamp: new Date(Date.now() - 45 * 60000).toISOString(), note: "AI matched and pickup confirmed by recipient" },
      { status: "EN_ROUTE_PICKUP", timestamp: new Date(Date.now() - 30 * 60000).toISOString(), note: "Transporter Rahul en route to The Grand Bistro" },
      { status: "COLLECTED", timestamp: new Date(Date.now() - 12 * 60000).toISOString(), note: "Food verified for quality, temperature check passed (72°C hot / sealed)" },
      { status: "IN_TRANSIT", timestamp: new Date(Date.now() - 5 * 60000).toISOString(), note: "Moving to City Hope Children's Shelter" }
    ],
    driverCoordinates: {
      lat: 12.9790,
      lng: 77.6010
    },
    estimatedArrivalMinutes: 8,
    verificationOtp: "4928"
  }
];

let notifications = [
  {
    id: "notif_1",
    userId: "usr_ngo_1",
    title: "AI Match Found!",
    message: "High urgency match: 50 portions of Veg Biryani available 1.8 km from you (3.5h shelf-life).",
    type: "MATCH_ALERT",
    read: false,
    timestamp: new Date().toISOString()
  },
  {
    id: "notif_2",
    userId: "usr_donor_1",
    title: "Pickup In Progress",
    message: "Eco-Van Transit driver Rahul Verma has collected the bakery surplus and is en route to shelter.",
    type: "DELIVERY_UPDATE",
    read: true,
    timestamp: new Date(Date.now() - 10 * 60000).toISOString()
  }
];

let signInLogs = [
  {
    id: "log_001",
    _id: "log_001",
    userId: "usr_admin_1",
    userName: "SmartSurplus Central Admin",
    userEmail: "admin@smartsurplus.ai",
    role: "admin",
    organizationType: "Platform Administration",
    loginMethod: "email_password",
    ipAddress: "192.168.1.105",
    userAgent: "Chrome 124.0 / Windows 11",
    status: "SUCCESS",
    timestamp: new Date(Date.now() - 5 * 60000).toISOString()
  },
  {
    id: "log_002",
    _id: "log_002",
    userId: "usr_driver_1",
    userName: "Rahul Verma (Eco-Van Transit)",
    userEmail: "rahul.transit@smartsurplus.org",
    role: "volunteer",
    organizationType: "Volunteer Logistics",
    loginMethod: "email_password",
    ipAddress: "106.51.72.18",
    userAgent: "Mobile Safari / iOS 17.4",
    status: "SUCCESS",
    timestamp: new Date(Date.now() - 10 * 60000).toISOString()
  },
  {
    id: "log_003",
    _id: "log_003",
    userId: "usr_donor_1",
    userName: "The Grand Bistro & Banquet",
    userEmail: "bistro@example.com",
    role: "donor",
    organizationType: "Restaurant",
    loginMethod: "email_password",
    ipAddress: "49.207.214.92",
    userAgent: "Chrome 124.0 / Windows 11",
    status: "SUCCESS",
    timestamp: new Date(Date.now() - 25 * 60000).toISOString()
  },
  {
    id: "log_004",
    _id: "log_004",
    userId: "usr_ngo_1",
    userName: "City Hope Children's Shelter",
    userEmail: "cityhope@ngo.org",
    role: "ngo",
    organizationType: "Shelter & Child Care",
    loginMethod: "email_password",
    ipAddress: "182.74.88.130",
    userAgent: "Firefox 125.0 / macOS",
    status: "SUCCESS",
    timestamp: new Date(Date.now() - 55 * 60000).toISOString()
  },
  {
    id: "log_005",
    _id: "log_005",
    userId: "usr_donor_2",
    userName: "FreshMart Hypermarket",
    userEmail: "freshmart@example.com",
    role: "donor",
    organizationType: "Supermarket",
    loginMethod: "email_password",
    ipAddress: "115.99.140.22",
    userAgent: "Edge 124.0 / Windows 11",
    status: "SUCCESS",
    timestamp: new Date(Date.now() - 120 * 60000).toISOString()
  }
];

const addSignInLog = (logEntry) => {
  const newLog = {
    id: `log_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    _id: `log_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    status: 'SUCCESS',
    loginMethod: 'email_password',
    ...logEntry
  };
  signInLogs.unshift(newLog); // Put newest at the front
  // Keep last 200 logs
  if (signInLogs.length > 200) {
    signInLogs.pop();
  }
  return newLog;
};

module.exports = {
  users,
  surplusResources,
  deliveries,
  notifications,
  signInLogs,
  addSignInLog,
  getNgoCandidates: () => users.filter(u => u.role === 'ngo')
};
