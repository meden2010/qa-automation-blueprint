import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:4321';

export const options = {
  vus: 5,
  duration: '10s',
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<200'],
  },
};

export default function () {
  const health = http.get(`${BASE_URL}/api/health`);
  check(health, {
    'health status 200': (r) => r.status === 200,
  });

  const orders = http.get(`${BASE_URL}/api/orders`, {
    headers: { Authorization: 'Bearer tok-admin-demo' },
  });
  check(orders, {
    'orders status 200': (r) => r.status === 200,
  });

  sleep(0.3);
}
