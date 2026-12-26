export const adminStats = [
  { key: 'users' as const, value: '12,345', change: 12.5, positive: true },
  { key: 'sellers' as const, value: '234', change: 5.2, positive: true },
  { key: 'products' as const, value: '5,678', change: 8.7, positive: true },
  { key: 'orders' as const, value: '8,901', change: 15.3, positive: true },
  { key: 'revenue' as const, value: 'EGP 1.23M', change: 22.1, positive: true },
  { key: 'commission' as const, value: 'EGP 123K', change: 18.9, positive: true },
];

export const revenueData = [
  { day: 'Mon', value: 145000 },
  { day: 'Tue', value: 178000 },
  { day: 'Wed', value: 156000 },
  { day: 'Thu', value: 210000 },
  { day: 'Fri', value: 245000 },
  { day: 'Sat', value: 289000 },
  { day: 'Sun', value: 267000 },
];

export const pendingItems = [
  { key: 'applications' as const, count: 12, href: '/admin/seller-applications' },
  { key: 'disputes' as const, count: 5, href: '/admin/disputes' },
  { key: 'refunds' as const, count: 8, href: '/admin/refunds' },
  { key: 'kyc' as const, count: 3, href: '/admin/kyc' },
];

export const recentOrders = [
  { id: '#ORD-8921', buyer: 'Ahmed M.', seller: 'GameStore', amount: 450, status: 'completed' as const },
  { id: '#ORD-8920', buyer: 'Sara K.', seller: 'ProGamer', amount: 1200, status: 'processing' as const },
  { id: '#ORD-8919', buyer: 'Mohamed A.', seller: 'EliteShop', amount: 250, status: 'completed' as const },
  { id: '#ORD-8918', buyer: 'Nour H.', seller: 'GameStore', amount: 890, status: 'pending' as const },
  { id: '#ORD-8917', buyer: 'Youssef T.', seller: 'ProGamer', amount: 3200, status: 'completed' as const },
];

export const activityFeed = [
  { id: 1, type: 'seller' as const, text: 'New seller application: GameZone', time: '2 min ago' },
  { id: 2, type: 'order' as const, text: 'Order #ORD-8921 completed — EGP 450', time: '15 min ago' },
  { id: 3, type: 'dispute' as const, text: 'New dispute opened on #ORD-8905', time: '1h ago' },
  { id: 4, type: 'user' as const, text: 'New user registered: layla_99', time: '2h ago' },
  { id: 5, type: 'payout' as const, text: 'Payout request: EGP 5,000 — GameStore', time: '3h ago' },
];
