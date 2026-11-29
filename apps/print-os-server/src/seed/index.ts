import { type Database, db, pool } from '../db/index.js';
import { catalogSeed } from '../modules/catalog/seed/catalog.seed.js';
import { customerSeed } from '../modules/customers/seed/customer.seed.js';
import { orderSeed } from '../modules/orders/seed/order.seed.js';

export interface ModuleSeed {
  name: string;
  clear: (database: Database) => Promise<void>;
  run: (database: Database) => Promise<void>;
}

/**
 * Register module seeds in dependency order (parents first, dependents after).
 * Clearing runs in reverse order before seeding in forward order.
 */
const MODULE_SEEDS: ModuleSeed[] = [customerSeed, catalogSeed, orderSeed];

async function runSeeds() {
  console.log('Clearing existing seeded tables...');
  for (const moduleSeed of [...MODULE_SEEDS].reverse()) {
    await moduleSeed.clear(db);
    console.log(`  - cleared ${moduleSeed.name}`);
  }

  console.log('Running module seeds...');
  for (const moduleSeed of MODULE_SEEDS) {
    await moduleSeed.run(db);
    console.log(`  - seeded ${moduleSeed.name}`);
  }

  console.log('Database seeding completed.');
}

try {
  await runSeeds();
} catch (error) {
  console.error('Database seeding failed:', error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
