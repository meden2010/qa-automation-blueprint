import http from 'node:http';
import { calculateShippingQuote, validateOrderPayload } from './pricing.mjs';

const PORT = Number(process.env.PORT || 4321);

// Deterministic demo credentials (never real secrets)
const USERS = {
  'admin@shipflow.demo': { password: 'Admin123!', role: 'admin', token: 'tok-admin-demo' },
  'viewer@shipflow.demo': { password: 'Viewer123!', role: 'viewer', token: 'tok-viewer-demo' },
};

const TOKENS = Object.fromEntries(
  Object.entries(USERS).map(([email, u]) => [u.token, { email, role: u.role }])
);

const INITIAL_ORDERS = [
  {
    id: 'ORD-1001',
    reference: 'SF-MX-001',
    destination: 'Monterrey, MX',
    weightKg: 120,
    express: false,
    status: 'in_transit',
    quoteUsd: calculateShippingQuote({ weightKg: 120, express: false }),
  },
  {
    id: 'ORD-1002',
    reference: 'SF-US-002',
    destination: 'Laredo, TX',
    weightKg: 650,
    express: true,
    status: 'pending',
    quoteUsd: calculateShippingQuote({ weightKg: 650, express: true }),
  },
];

let orders = structuredClone(INITIAL_ORDERS);
let seq = 1003;

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 100_000) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function getAuthUser(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  return TOKENS[token] || null;
}

const HTML_PAGE = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>ShipFlow — QA Blueprint Demo App</title>
  <style>
    :root { font-family: system-ui, -apple-system, sans-serif; color-scheme: dark; }
    body { margin: 0; background: #0b1120; color: #e2e8f0; }
    .wrap { max-width: 920px; margin: 0 auto; padding: 28px 20px; }
    header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; border-bottom: 1px solid #1e293b; padding-bottom: 14px; }
    h1 { margin: 0; font-size: 20px; color: #38bdf8; }
    .card { background: #111827; border: 1px solid #1f2937; border-radius: 10px; padding: 18px; margin-bottom: 18px; }
    .row { display: flex; gap: 10px; flex-wrap: wrap; align-items: flex-end; }
    label { display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: #94a3b8; }
    input, select { background: #0f172a; border: 1px solid #334155; color: #f8fafc; padding: 8px 10px; border-radius: 6px; font-size: 13px; }
    button { background: #2563eb; color: #fff; border: 0; padding: 8px 14px; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 13px; }
    button.secondary { background: #334155; }
    button.danger { background: #dc2626; }
    button:disabled { opacity: 0.45; cursor: not-allowed; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #1e293b; }
    .badge { padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; background: #1e293b; }
    .error { color: #f87171; font-size: 12.5px; margin-top: 8px; }
    .hidden { display: none; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <h1>ShipFlow · QA Demo</h1>
      <div id="user-bar" class="hidden">
        <span id="user-badge" data-testid="user-badge" class="badge"></span>
        <button id="logout-btn" data-testid="logout-btn" class="secondary" type="button">Sign out</button>
      </div>
    </header>

    <section id="login-view" class="card" data-testid="login-view">
      <h2 style="margin-top:0;font-size:16px">Sign in</h2>
      <form id="login-form" class="row">
        <label>Email
          <input id="email" data-testid="login-email" type="email" required placeholder="admin@shipflow.demo" />
        </label>
        <label>Password
          <input id="password" data-testid="login-password" type="password" required placeholder="••••••••" />
        </label>
        <button type="submit" data-testid="login-submit">Sign in</button>
      </form>
      <p id="login-error" data-testid="login-error" class="error hidden" role="alert"></p>
    </section>

    <section id="app-view" class="hidden" data-testid="app-view">
      <div id="create-card" class="card" data-testid="create-order-card">
        <h2 style="margin-top:0;font-size:15px">New Order</h2>
        <form id="order-form" class="row">
          <label>Reference
            <input id="ref" data-testid="order-ref" required placeholder="SF-MX-200" />
          </label>
          <label>Destination
            <input id="dest" data-testid="order-dest" required placeholder="Austin, TX" />
          </label>
          <label>Weight (kg)
            <input id="weight" data-testid="order-weight" type="number" step="0.1" required placeholder="250" />
          </label>
          <label style="flex-direction:row;align-items:center;gap:6px;padding-bottom:8px">
            <input id="express" data-testid="order-express" type="checkbox" /> Express
          </label>
          <button type="submit" data-testid="order-submit">Create Order</button>
        </form>
        <p id="order-error" data-testid="order-error" class="error hidden" role="alert"></p>
      </div>

      <div class="card">
        <div class="row" style="justify-content:space-between;margin-bottom:12px">
          <h2 style="margin:0;font-size:15px">Orders</h2>
          <div class="row">
            <input id="search" data-testid="orders-search" placeholder="Search reference or destination..." />
            <select id="status-filter" data-testid="orders-status-filter" aria-label="Filter by status">
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="in_transit">In transit</option>
              <option value="delivered">Delivered</option>
            </select>
          </div>
        </div>
        <table data-testid="orders-table">
          <thead>
            <tr><th>ID</th><th>Reference</th><th>Destination</th><th>Weight</th><th>Quote (USD)</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody id="orders-body" data-testid="orders-body"></tbody>
        </table>
      </div>
    </section>
  </div>

  <script>
    const state = { token: '', role: '', email: '', orders: [] };
    const $ = (id) => document.getElementById(id);

    async function loadOrders() {
      const res = await fetch('/api/orders', { headers: { Authorization: 'Bearer ' + state.token } });
      if (!res.ok) return;
      const data = await res.json();
      state.orders = data.orders;
      renderOrders();
    }

    function renderOrders() {
      const q = $('search').value.trim().toLowerCase();
      const st = $('status-filter').value;
      const filtered = state.orders.filter((o) => {
        if (st !== 'all' && o.status !== st) return false;
        if (q && !o.reference.toLowerCase().includes(q) && !o.destination.toLowerCase().includes(q)) return false;
        return true;
      });
      const tbody = $('orders-body');
      tbody.innerHTML = '';
      for (const o of filtered) {
        const tr = document.createElement('tr');
        tr.setAttribute('data-testid', 'order-row-' + o.reference);
        tr.innerHTML =
          '<td>' + o.id + '</td>' +
          '<td><strong>' + o.reference + '</strong></td>' +
          '<td>' + o.destination + '</td>' +
          '<td>' + o.weightKg + ' kg</td>' +
          '<td>$' + o.quoteUsd.toFixed(2) + '</td>' +
          '<td><span class="badge">' + o.status + '</span></td>' +
          '<td>' + (state.role === 'admin'
            ? '<button type="button" class="danger" data-delete="' + o.id + '" data-testid="delete-' + o.reference + '">Delete</button>'
            : '<span style="color:#64748b;font-size:12px">Read-only</span>') + '</td>';
        tbody.appendChild(tr);
      }
      tbody.querySelectorAll('[data-delete]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-delete');
          await fetch('/api/orders/' + id, { method: 'DELETE', headers: { Authorization: 'Bearer ' + state.token } });
          await loadOrders();
        });
      });
    }

    $('login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      $('login-error').classList.add('hidden');
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: $('email').value, password: $('password').value }),
      });
      const data = await res.json();
      if (!res.ok) {
        $('login-error').textContent = data.error || 'Invalid credentials';
        $('login-error').classList.remove('hidden');
        return;
      }
      state.token = data.token;
      state.role = data.role;
      state.email = data.email;
      $('user-badge').textContent = state.role.toUpperCase() + ' · ' + state.email;
      $('user-bar').classList.remove('hidden');
      $('login-view').classList.add('hidden');
      $('app-view').classList.remove('hidden');
      $('create-card').classList.toggle('hidden', state.role !== 'admin');
      await loadOrders();
    });

    $('logout-btn').addEventListener('click', () => {
      state.token = '';
      state.role = '';
      $('user-bar').classList.add('hidden');
      $('app-view').classList.add('hidden');
      $('login-view').classList.remove('hidden');
    });

    $('order-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      $('order-error').classList.add('hidden');
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + state.token },
        body: JSON.stringify({
          reference: $('ref').value.trim().toUpperCase(),
          destination: $('dest').value.trim(),
          weightKg: Number($('weight').value),
          express: $('express').checked,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        $('order-error').textContent = (data.errors && data.errors.join('; ')) || data.error || 'Failed to create order';
        $('order-error').classList.remove('hidden');
        return;
      }
      $('order-form').reset();
      await loadOrders();
    });

    $('search').addEventListener('input', renderOrders);
    $('status-filter').addEventListener('change', renderOrders);
  </script>
</body>
</html>`;

export const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const { pathname } = url;

  if (req.method === 'GET' && pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(HTML_PAGE);
    return;
  }

  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, { status: 'ok', service: 'shipflow-demo' });
  }

  // Test helper to reset in-memory state between isolated test runs
  if (req.method === 'POST' && pathname === '/api/test/reset') {
    orders = structuredClone(INITIAL_ORDERS);
    seq = 1003;
    return sendJson(res, 200, { reset: true });
  }

  if (req.method === 'POST' && pathname === '/api/auth/login') {
    try {
      const body = await readBody(req);
      const user = USERS[String(body.email || '').trim().toLowerCase()];
      if (!user || user.password !== body.password) {
        return sendJson(res, 401, { error: 'Invalid email or password' });
      }
      return sendJson(res, 200, {
        token: user.token,
        role: user.role,
        email: String(body.email).trim().toLowerCase(),
      });
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON body' });
    }
  }

  if (pathname.startsWith('/api/orders')) {
    const auth = getAuthUser(req);
    if (!auth) {
      return sendJson(res, 401, { error: 'Authentication required' });
    }

    if (req.method === 'GET' && pathname === '/api/orders') {
      return sendJson(res, 200, { orders });
    }

    if (req.method === 'POST' && pathname === '/api/orders') {
      if (auth.role !== 'admin') {
        return sendJson(res, 403, { error: 'Forbidden: admin role required' });
      }
      try {
        const body = await readBody(req);
        const errors = validateOrderPayload(body);
        if (errors.length > 0) {
          return sendJson(res, 400, { errors });
        }
        const weightKg = Number(body.weightKg);
        const express = Boolean(body.express);
        const order = {
          id: `ORD-${seq++}`,
          reference: String(body.reference).trim().toUpperCase(),
          destination: String(body.destination).trim(),
          weightKg,
          express,
          status: 'pending',
          quoteUsd: calculateShippingQuote({ weightKg, express }),
        };
        orders.unshift(order);
        return sendJson(res, 201, { order });
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON body' });
      }
    }

    const match = pathname.match(/^\/api\/orders\/(ORD-\d+)$/);
    if (req.method === 'DELETE' && match) {
      if (auth.role !== 'admin') {
        return sendJson(res, 403, { error: 'Forbidden: admin role required' });
      }
      const idx = orders.findIndex((o) => o.id === match[1]);
      if (idx < 0) return sendJson(res, 404, { error: 'Order not found' });
      const [removed] = orders.splice(idx, 1);
      return sendJson(res, 200, { deleted: removed.id });
    }
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`ShipFlow Demo App running at http://127.0.0.1:${PORT}`);
});
