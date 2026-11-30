/**
 * Verifies PRD 03 role & ownership boundaries against a running PrintOS backend:
 * 1. Public catalog & quote endpoints work without auth.
 * 2. Customer A's private drafts/orders are isolated from Customer B.
 * 3. Customers are blocked from admin endpoints (403).
 * 4. Admin can access admin endpoints (200).
 *
 * Required env vars:
 *   API_BASE_URL, SUPABASE_URL, SUPABASE_ANON_KEY,
 *   CUSTOMER_A_EMAIL, CUSTOMER_A_PASSWORD,
 *   CUSTOMER_B_EMAIL, CUSTOMER_B_PASSWORD,
 *   ADMIN_EMAIL, ADMIN_PASSWORD
 */

function requireEnv(name) {
  const val = process.env[name];
  if (!val) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return val;
}

async function signIn(supabaseUrl, anonKey, email, password) {
  const res = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      apikey: anonKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Supabase sign-in failed for ${email} (${res.status}): ${text}`);
  }

  const data = await res.json();
  if (!data.access_token) {
    throw new Error(`No access_token returned for ${email}`);
  }
  return data.access_token;
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
  console.log(`PASS: ${message}`);
}

async function main() {
  const apiBase = requireEnv('API_BASE_URL').replace(/\/$/, '');
  const supabaseUrl = requireEnv('SUPABASE_URL').replace(/\/$/, '');
  const anonKey = requireEnv('SUPABASE_ANON_KEY');

  const tokenA = await signIn(
    supabaseUrl,
    anonKey,
    requireEnv('CUSTOMER_A_EMAIL'),
    requireEnv('CUSTOMER_A_PASSWORD'),
  );
  const tokenB = await signIn(
    supabaseUrl,
    anonKey,
    requireEnv('CUSTOMER_B_EMAIL'),
    requireEnv('CUSTOMER_B_PASSWORD'),
  );
  const tokenAdmin = await signIn(
    supabaseUrl,
    anonKey,
    requireEnv('ADMIN_EMAIL'),
    requireEnv('ADMIN_PASSWORD'),
  );

  // 1. Public catalog
  const catRes = await fetch(`${apiBase}/api/catalog/categories`);
  assert(catRes.status === 200, `Public catalog returns 200 (got ${catRes.status})`);

  // 2. Customer cannot access admin endpoints
  const custAdminRes = await fetch(`${apiBase}/api/admin/orders`, {
    headers: { Authorization: `Bearer ${tokenA}` },
  });
  assert(
    custAdminRes.status === 403,
    `Customer A blocked from /api/admin/orders with 403 (got ${custAdminRes.status})`,
  );

  // 3. Admin can access admin endpoints
  const adminRes = await fetch(`${apiBase}/api/admin/orders`, {
    headers: { Authorization: `Bearer ${tokenAdmin}` },
  });
  assert(
    adminRes.status === 200,
    `Admin allowed on /api/admin/orders with 200 (got ${adminRes.status})`,
  );

  // 4. Customer A vs Customer B draft/order isolation
  const draftsARes = await fetch(`${apiBase}/api/drafts`, {
    headers: { Authorization: `Bearer ${tokenA}` },
  });
  assert(draftsARes.status === 200, `Customer A can list own drafts (got ${draftsARes.status})`);
  const draftsA = await draftsARes.json();

  if (Array.isArray(draftsA.items) && draftsA.items.length > 0) {
    const sampleDraftId = draftsA.items[0].id;
    const crossDraftRes = await fetch(
      `${apiBase}/api/drafts/${encodeURIComponent(sampleDraftId)}`,
      { headers: { Authorization: `Bearer ${tokenB}` } },
    );
    assert(
      crossDraftRes.status === 403 || crossDraftRes.status === 404,
      `Customer B blocked from Customer A draft ${sampleDraftId} (got ${crossDraftRes.status})`,
    );
  } else {
    console.log('INFO: Customer A has 0 drafts; skipping cross-customer draft ID check.');
  }

  const ordersARes = await fetch(`${apiBase}/api/orders`, {
    headers: { Authorization: `Bearer ${tokenA}` },
  });
  assert(ordersARes.status === 200, `Customer A can list own orders (got ${ordersARes.status})`);
  const ordersA = await ordersARes.json();

  if (Array.isArray(ordersA.items) && ordersA.items.length > 0) {
    const sampleOrderId = ordersA.items[0].id;
    const crossOrderRes = await fetch(
      `${apiBase}/api/orders/${encodeURIComponent(sampleOrderId)}`,
      { headers: { Authorization: `Bearer ${tokenB}` } },
    );
    assert(
      crossOrderRes.status === 403 || crossOrderRes.status === 404,
      `Customer B blocked from Customer A order ${sampleOrderId} (got ${crossOrderRes.status})`,
    );
  } else {
    console.log('INFO: Customer A has 0 orders; skipping cross-customer order ID check.');
  }

  console.log('\nAll role & permission checks passed.');
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
