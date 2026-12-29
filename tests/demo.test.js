import test from 'node:test';
import assert from 'node:assert/strict';
import { validateDemo } from '../scripts/demo-env.js';

const isolated = { VITE_API_URL: 'https://catalog.example.org', VITE_CHECKOUT_ENABLED: 'false' };
test('Aceita API independente sem Stripe e recusa configurações misturadas', () => {
  assert.doesNotThrow(() => validateDemo(isolated));
  for (const changes of [
    { VITE_API_URL: 'https://mvburguerback.onrender.com' },
    { VITE_API_URL: 'https://user:pass@catalog.example.org' },
    { VITE_API_URL: 'https://catalog.example.org/path' },
    { VITE_CHECKOUT_ENABLED: 'true' },
    { VITE_STRIPE_PUBLISHABLE_KEY: 'pk_test_' + '0'.repeat(24) },
  ]) assert.throws(() => validateDemo({ ...isolated, ...changes }));
});

const demo = {
  VITE_API_URL: 'https://mvburguerback.onrender.com',
  VITE_STRIPE_PUBLISHABLE_KEY: 'pk_test_' + '0'.repeat(24),
};

test('Aceita a configuração pública da demonstração', () => {
  assert.doesNotThrow(() => validateDemo(demo));
});
for (const [name, change] of [
  ['API ausente', { VITE_API_URL: '' }],
  ['HTTP local', { VITE_API_URL: 'http://localhost:3001' }],
  ['outra origem', { VITE_API_URL: 'https://mvburguerback.onrender.com.invalid' }],
  ['chave de produção', { VITE_STRIPE_PUBLISHABLE_KEY: 'pk_live_' + '0'.repeat(24) }],
  ['chave privada', { VITE_STRIPE_PUBLISHABLE_KEY: 'sk_test_' + '0'.repeat(24) }],
  ['variável pública extra', { VITE_EXTRA: 'example' }],
]) {
  test('Bloqueia ' + name, () => assert.throws(() => validateDemo({ ...demo, ...change })));
}
