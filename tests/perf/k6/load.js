import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:4321';

export const options = {
  stages: [
    { duration: '10s', target: 15 },
    { duration: '20s', target: 30 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<250', 'p(99)<450'],
  },
};

export default function () {
  const res = http.get(`${BASE_URL}/api/orders`, {
    headers: { Authorization: 'Bearer tok-admin-demo' },
  });
  check(res, {
    'GET /api/orders returns 200': (r) => r.status === 200,
    'returns orders array': (r) => Array.isArray(r.json('orders')),
  });
  sleep(0.2);
}
