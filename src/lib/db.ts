import 'server-only';

import { getCloudflareContext } from '@opennextjs/cloudflare';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/generated/prisma/client';

type HyperdriveBinding = {
  connectionString: string;
};

type CloudflareRuntimeEnv = {
  HYPERDRIVE?: HyperdriveBinding;
};

/**
 * Runs a database operation with a request-scoped Prisma client.
 *
 * Production uses the Cloudflare Hyperdrive binding. Local development uses
 * DATABASE_URL so the app can still run outside the Workers runtime.
 * The client is disconnected after each operation; Hyperdrive owns the
 * cross-request connection pool.
 */
export async function withDb<T>(
  operation: (client: PrismaClient) => Promise<T>,
): Promise<T> {
  let connectionString: string;

  if (process.env.NODE_ENV === 'production') {
    const { env: cloudflareEnv } = getCloudflareContext();
    const hyperdrive = (cloudflareEnv as typeof cloudflareEnv & CloudflareRuntimeEnv)
      .HYPERDRIVE;

    if (!hyperdrive?.connectionString) {
      throw new Error('Cloudflare HYPERDRIVE binding is not configured');
    }

    connectionString = hyperdrive.connectionString;
  } else {
    const localConnectionString = process.env.DATABASE_URL;

    if (!localConnectionString) {
      throw new Error('DATABASE_URL is required for local database access');
    }

    connectionString = localConnectionString;
  }

  const client = new PrismaClient({
    adapter: new PrismaPg({
      connectionString,
      max: 1,
    }),
  });

  try {
    return await operation(client);
  } finally {
    await client.$disconnect();
  }
}
