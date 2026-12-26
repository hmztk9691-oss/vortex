export const ROLES = ['buyer', 'seller', 'admin'] as const;
export type Role = (typeof ROLES)[number];

export const PERMISSIONS = [
  // Buyer
  'order:create',
  'order:read:own',
  'review:create',
  'wishlist:manage:own',
  'message:send',
  'dispute:create:own',

  // Seller
  'seller:apply',
  'product:create:own',
  'product:update:own',
  'product:delete:own',
  'order:read:seller',
  'order:fulfill:own',
  'payout:request:own',
  'earnings:read:own',
  'seller:analytics:own',

  // Admin
  'admin:access',
  'admin:users:manage',
  'admin:sellers:review',
  'admin:products:moderate',
  'admin:orders:manage',
  'admin:payments:manage',
  'admin:refunds:manage',
  'admin:disputes:resolve',
  'admin:commissions:manage',
  'admin:payouts:approve',
  'admin:games:manage',
  'admin:categories:manage',
  'admin:coupons:manage',
  'admin:settings:manage',
  'admin:audit:read',
] as const;
export type Permission = (typeof PERMISSIONS)[number];

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  buyer: [
    'order:create',
    'order:read:own',
    'review:create',
    'wishlist:manage:own',
    'message:send',
    'dispute:create:own',
  ],
  seller: [
    'order:create',
    'order:read:own',
    'review:create',
    'wishlist:manage:own',
    'message:send',
    'dispute:create:own',
    'seller:apply',
    'product:create:own',
    'product:update:own',
    'product:delete:own',
    'order:read:seller',
    'order:fulfill:own',
    'payout:request:own',
    'earnings:read:own',
    'seller:analytics:own',
  ],
  admin: [...PERMISSIONS],
};

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
