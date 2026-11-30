import { inArray } from 'drizzle-orm';
import { customerAddress, customerNote, customerProfile } from '../../../db/schema.js';
import { supabaseAdmin } from '../../../lib/supabase.js';
import type { ModuleSeed } from '../../../seed/index.js';

const SEED_USERS = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    email: 'staff@printos.local',
    password: 'Password123!',
    fullName: 'PrintOS Staff Admin',
    role: 'admin',
    isCustomer: false,
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    email: 'aarav@vertexprints.com',
    password: 'Password123!',
    fullName: 'Aarav Mehta',
    role: 'member',
    isCustomer: true,
    companyName: 'Vertex Prints Pvt Ltd',
    phone: '+91 98201 44510',
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    email: 'priya@studiochroma.in',
    password: 'Password123!',
    fullName: 'Priya Sharma',
    role: 'member',
    isCustomer: true,
    companyName: 'Studio Chroma',
    phone: '+91 98112 77823',
  },
  {
    id: '00000000-0000-4000-8000-000000000004',
    email: 'rohan@kapoorpackaging.co',
    password: 'Password123!',
    fullName: 'Rohan Kapoor',
    role: 'member',
    isCustomer: true,
    companyName: 'Kapoor Packaging Co.',
    phone: '+91 97654 33109',
  },
  {
    id: '00000000-0000-4000-8000-000000000005',
    email: 'customer@printos.demo',
    password: 'PrintOS@1234',
    fullName: 'Demo Customer',
    role: 'customer',
    isCustomer: true,
    companyName: 'Demo Print Studio',
    phone: '+91 98000 00001',
  },
  {
    id: '00000000-0000-4000-8000-000000000006',
    email: 'admin@printos.demo',
    password: 'PrintOS@1234',
    fullName: 'Demo Admin',
    role: 'admin',
    isCustomer: false,
  },
] as const;

export const customerSeed: ModuleSeed = {
  name: 'customers',
  async clear(database) {
    const ids = SEED_USERS.map((u) => u.id);
    await database.delete(customerNote).where(inArray(customerNote.userId, ids));
    await database.delete(customerAddress).where(inArray(customerAddress.userId, ids));
    await database.delete(customerProfile).where(inArray(customerProfile.userId, ids));
  },
  async run(database) {
    for (const u of SEED_USERS) {
      const { error } = await supabaseAdmin.auth.admin.createUser({
        id: u.id,
        email: u.email,
        password: u.password,
        email_confirm: true,
        user_metadata: { full_name: u.fullName },
        app_metadata: { role: u.role },
      });
      if (error) {
        await supabaseAdmin.auth.admin.updateUserById(u.id, {
          email: u.email,
          password: u.password,
          email_confirm: true,
          app_metadata: { role: u.role },
          user_metadata: { full_name: u.fullName },
        });
      }
    }

    const customersToInsert = SEED_USERS.filter((u) => u.isCustomer).map((u) => ({
      userId: u.id,
      email: u.email,
      fullName: u.fullName,
      companyName: 'companyName' in u ? u.companyName : null,
      phone: 'phone' in u ? u.phone : null,
    }));

    await database.insert(customerProfile).values(customersToInsert).onConflictDoNothing();

    await database.insert(customerAddress).values([
      {
        id: 'seed-addr-1',
        userId: SEED_USERS[1].id,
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
        userId: SEED_USERS[1].id,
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
        userId: SEED_USERS[2].id,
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
        userId: SEED_USERS[1].id,
        note: 'Prefers matte lamination on bulk brochure runs. Net-15 billing approved.',
        createdBy: SEED_USERS[0].id,
      },
      {
        id: 'seed-note-2',
        userId: SEED_USERS[2].id,
        note: 'Requires Pantone color proof before final offset print.',
        createdBy: SEED_USERS[0].id,
      },
    ]);
  },
};
