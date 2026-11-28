import { inArray } from 'drizzle-orm';
import { customerAddress, customerNote, customerProfile, user } from '../../../db/schema.js';
import type { ModuleSeed } from '../../../seed/index.js';

const SEED_USER_IDS = [
  'seed-customer-1',
  'seed-customer-2',
  'seed-customer-3',
  'seed-staff-admin-1',
];

export const customerSeed: ModuleSeed = {
  name: 'customers',
  async clear(database) {
    await database.delete(user).where(inArray(user.id, SEED_USER_IDS));
  },
  async run(database) {
    await database.insert(user).values([
      {
        id: 'seed-staff-admin-1',
        name: 'PrintOS Staff Admin',
        email: 'staff@printos.local',
        emailVerified: true,
        role: 'admin',
      },
      {
        id: 'seed-customer-1',
        name: 'Aarav Mehta',
        email: 'aarav@vertexprints.com',
        emailVerified: true,
        role: 'member',
      },
      {
        id: 'seed-customer-2',
        name: 'Priya Sharma',
        email: 'priya@studiochroma.in',
        emailVerified: true,
        role: 'member',
      },
      {
        id: 'seed-customer-3',
        name: 'Rohan Kapoor',
        email: 'rohan@kapoorpackaging.co',
        emailVerified: false,
        role: 'member',
      },
    ]);

    await database.insert(customerProfile).values([
      {
        userId: 'seed-customer-1',
        fullName: 'Aarav Mehta',
        companyName: 'Vertex Prints Pvt Ltd',
        phone: '+91 98201 44510',
      },
      {
        userId: 'seed-customer-2',
        fullName: 'Priya Sharma',
        companyName: 'Studio Chroma',
        phone: '+91 98112 77823',
      },
      {
        userId: 'seed-customer-3',
        fullName: 'Rohan Kapoor',
        companyName: 'Kapoor Packaging Co.',
        phone: '+91 97654 33109',
      },
    ]);

    await database.insert(customerAddress).values([
      {
        id: 'seed-addr-1',
        userId: 'seed-customer-1',
        label: 'Headquarters',
        line1: 'Plot 14, Industrial Estate, Andheri East',
        line2: 'Near MIDC Gate 2',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400093',
        country: 'India',
        isDefault: true,
      },
      {
        id: 'seed-addr-2',
        userId: 'seed-customer-1',
        label: 'Warehouse',
        line1: 'Unit 8, Bhiwandi Logistics Park',
        line2: null,
        city: 'Thane',
        state: 'Maharashtra',
        postalCode: '421302',
        country: 'India',
        isDefault: false,
      },
      {
        id: 'seed-addr-3',
        userId: 'seed-customer-2',
        label: 'Studio',
        line1: '22B, Hauz Khas Village',
        line2: '2nd Floor',
        city: 'New Delhi',
        state: 'Delhi',
        postalCode: '110016',
        country: 'India',
        isDefault: true,
      },
    ]);

    await database.insert(customerNote).values([
      {
        id: 'seed-note-1',
        userId: 'seed-customer-1',
        note: 'Prefers matte lamination on bulk brochure runs. Net-15 billing approved.',
        createdBy: 'seed-staff-admin-1',
      },
      {
        id: 'seed-note-2',
        userId: 'seed-customer-2',
        note: 'Requires Pantone color proof before final offset print.',
        createdBy: 'seed-staff-admin-1',
      },
    ]);
  },
};
