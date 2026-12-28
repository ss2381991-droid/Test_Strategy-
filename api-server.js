// QA Practice API - no packages needed.  Run:  node api-server.js
// Base URL http://localhost:3000   Data is in memory; POST /reset restores it.
const http = require('http');
const PORT = process.env.PORT || 3000;
const USERS = {
  'qa@test.com':     { password: 'Pass@123', role: 'admin',  token: 'admin-token-123' },
  'viewer@test.com': { password: 'Pass@123', role: 'viewer', token: 'viewer-token-456' }
};
let products, customers, orders, nextCustomer, nextOrder;
function reset() {
  products = [
    { id: 1, name: 'Laptop', category: 'electronics', price: 650, stock: 5 },
    { id: 2, name: 'Mouse', category: 'electronics', price: 15, stock: 40 },
    { id: 3, name: 'Desk', category: 'furniture', price: 120, stock: 8 },
    { id: 4, name: 'Chair', category: 'furniture', price: 80, stock: 0 },
    { id: 5, name: 'Notebook', category: 'stationery', price: 3, stock: 200 }
  ];
  customers = [
    { id: 1, name: 'Asha Rao', email: 'asha@example.com', phone: '07000000001', city: 'London' },
    { id: 2, name: 'Ben Cole', email: 'ben@example.com', phone: '07000000002', city: 'Leeds' }
  ];
  orders = []; nextCustomer = 3; nextOrder = 1001;
}
reset();

function send(res, status, body, headers = {}) {
  const text = body === undefined ? '' : JSON.stringify(body);
  res.writeHead(status, {
    ...(text ? { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(text) } : {}),
    'Access-Control-Allow-Origin': '*', ...headers
  });
  res.end(res.req.method === 'HEAD' ? undefined : text);
}
const fail = (res, status, error, message, headers) => send(res, status, { error, message }, headers);
const validEmail = e => typeof e === 'string' && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);
const validName = n => typeof n === 'string' && n.trim().length > 0 && n.length <= 50;

function methodsFor(path) {
  if (path === '/health' || path === '/products' || /^\/products\/\d+$/.test(path)) return ['GET', 'HEAD', 'OPTIONS'];
  if (path === '/auth/token' || path === '/reset' || path === '/orders') return ['POST', 'OPTIONS'];
  if (/^\/orders\/\d+$/.test(path)) return ['GET', 'HEAD', 'OPTIONS'];
  if (path === '/customers') return ['GET', 'HEAD', 'POST', 'OPTIONS'];
  if (/^\/customers\/\d+$/.test(path)) return ['GET', 'HEAD', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'];
  return null;
}

function handle(req, res, raw) {
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = req.method;
  const allowed = methodsFor(path);
  if (!allowed) return fail(res, 404, 'not_found', 'No such endpoint');
  const allow = { Allow: allowed.join(', ') };
  if (method === 'OPTIONS') return send(res, 204, undefined, { ...allow, 'Access-Control-Allow-Methods': allow.Allow, 'Access-Control-Allow-Headers': 'Authorization, Content-Type' });
  if (!allowed.includes(method)) return fail(res, 405, 'method_not_allowed', method + ' is not allowed here', allow);

  let body;
  if (['POST', 'PUT', 'PATCH'].includes(method) && path !== '/reset') {
    if (!/^application\/json/.test(req.headers['content-type'] || '')) return fail(res, 415, 'unsupported_media_type', 'Send Content-Type: application/json');
    try { body = JSON.parse(raw); } catch { return fail(res, 400, 'invalid_json', 'Body is not valid JSON'); }
    if (body === null || typeof body !== 'object' || Array.isArray(body)) return fail(res, 400, 'invalid_body', 'Body must be a JSON object');
  }
  const read = method === 'GET' || method === 'HEAD';
  if (path === '/health') return send(res, 200, { status: 'ok' });
  if (path === '/reset') { reset(); return send(res, 200, { status: 'reset' }); }
  if (path === '/auth/token') {
    const u = USERS[body.email];
    if (!u || u.password !== body.password) return fail(res, 401, 'invalid_credentials', 'Email or password is wrong');
    return send(res, 200, { access_token: u.token, token_type: 'Bearer', role: u.role });
  }
  const id = Number(path.split('/')[2]);
  if (path === '/products') {
    const category = url.searchParams.get('category');
    const page = Number(url.searchParams.get('page') || 1);
    const limit = Number(url.searchParams.get('limit') || 10);
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 50) return fail(res, 400, 'invalid_query', 'page >= 1 and limit 1 to 50');
    const list = category ? products.filter(p => p.category === category) : products;
    return send(res, 200, { page, limit, total: list.length, data: list.slice((page - 1) * limit, page * limit) });
  }
  if (path.startsWith('/products/')) {
    const p = products.find(x => x.id === id);
    return p ? send(res, 200, p) : fail(res, 404, 'not_found', 'Product not found');
  }

  // Everything below needs a token
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  const user = Object.values(USERS).find(u => u.token === token);
  if (!user) return fail(res, 401, 'unauthorized', 'Missing or invalid token', { 'WWW-Authenticate': 'Bearer' });
  if (!read && user.role !== 'admin') return fail(res, 403, 'forbidden', 'Your role can only read');

  if (path === '/customers' && read) return send(res, 200, { total: customers.length, data: customers });
  if (path === '/customers') {
    if (!validName(body.name) || !validEmail(body.email)) return fail(res, 400, 'validation_failed', 'name (1 to 50 characters) and a valid email are required');
    if (customers.some(c => c.email === body.email)) return fail(res, 409, 'duplicate_email', 'A customer with this email exists');
    const c = { id: nextCustomer++, name: body.name, email: body.email, phone: body.phone ?? null, city: body.city ?? null };
    customers.push(c);
    return send(res, 201, c, { Location: '/customers/' + c.id });
  }
  if (path.startsWith('/customers/')) {
    const i = customers.findIndex(x => x.id === id);
    if (i < 0) return fail(res, 404, 'not_found', 'Customer not found');
    const c = customers[i];
    if (read) return send(res, 200, c);
    if (method === 'DELETE') { customers.splice(i, 1); return send(res, 204); }
    if (method === 'PUT') {          // replaces the whole record
      if (!validName(body.name) || !validEmail(body.email)) return fail(res, 400, 'validation_failed', 'PUT needs name and email');
      if (customers.some(x => x.id !== id && x.email === body.email)) return fail(res, 409, 'duplicate_email', 'A customer with this email exists');
      customers[i] = { id, name: body.name, email: body.email, phone: body.phone ?? null, city: body.city ?? null };
      return send(res, 200, customers[i]);
    }
    // PATCH changes only the fields sent
    if ('name' in body && !validName(body.name)) return fail(res, 400, 'validation_failed', 'name must be 1 to 50 characters');
    if ('email' in body && !validEmail(body.email)) return fail(res, 400, 'validation_failed', 'email is not valid');
    for (const k of ['name', 'email', 'phone', 'city']) if (k in body) c[k] = body[k];
    return send(res, 200, c);
  }
  if (path === '/orders') {
    const p = products.find(x => x.id === body.productId);
    const q = body.quantity;
    if (!p || !Number.isInteger(q) || q < 0) return fail(res, 400, 'validation_failed', 'productId and quantity are required');
    if (q > p.stock) return fail(res, 422, 'out_of_stock', 'Not enough stock');
    p.stock -= q;
    const o = { id: nextOrder++, productId: p.id, quantity: q, total: p.price * q, status: 'created' };
    orders.push(o);
    return send(res, 201, o, { Location: '/orders/' + o.id });
  }
  const o = orders.find(x => x.id === id);
  return o ? send(res, 200, o) : fail(res, 404, 'not_found', 'Order not found');
}

http.createServer((req, res) => {
  let raw = '';
  req.on('data', d => { raw += d; if (raw.length > 1e5) req.destroy(); });
  req.on('end', () => handle(req, res, raw));
}).listen(PORT, '127.0.0.1', () => console.log('QA Practice API on http://localhost:' + PORT));
