import { toCents } from '../src/utils/formatPrice.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { imageProps, fallback } from '../src/utils/image.js';
import { startCheckout, finalizeCheckout } from '../src/services/checkout.js';

for (const url of [
  null,
  'http://localhost:3001/products-files/a.jpg',
  'javascript:void(0)',
  'https://127.0.0.1/a.jpg',
  'http://cdn.invalid/a.png',
]) {
  test('Imagem bloqueada ' + url, () =>
    assert.equal(imageProps(url).src, fallback),
  );
}
test('HTTPS e fallback sem loop', () => {
  const url = 'https://cdn.invalid/a.jpg';
  const props = imageProps(url);
  assert.equal(props.src, url);
  let calls = 0;
  const currentTarget = {
    getAttribute: () => (calls ? fallback : url),
    set src(value) {
      assert.equal(value, fallback);
      calls++;
    },
  };
  props.onError({ currentTarget });
  props.onError({ currentTarget });
  assert.equal(calls, 1);
});

const id = crypto.randomUUID();
const items = [{ id: 1, quantity: 2, price: 1 }];
function memory() {
  const data = new Map();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
    removeItem: (k) => data.delete(k),
  };
}
test('Reenvio usa a mesma chave, ignora preço e separa usuários', async () => {
  const keys = [];
  const api = {
    async post(path, body, opts) {
      if (path === '/checkouts') {
        assert.deepEqual(body.products, [{ id: 1, quantity: 2 }]);
        keys.push(opts.headers['Idempotency-Key']);
        return { data: { id } };
      }
      assert.equal(path, '/checkouts/' + id + '/payment');
      throw new Error('offline');
    },
  };
  const storage = memory();
  for (const user of ['a', 'a', 'b'])
    await assert.rejects(startCheckout(api, items, user, storage), /offline/);
  assert.equal(keys[0], keys[1]);
  assert.notEqual(keys[1], keys[2]);
});
test('Pedido concluído dispensa novo pagamento e só libera chave após confirmação', async () => {
  const storage = memory();
  const keys = [];
  const api = {
    async post(path, body, opts) {
      assert.equal(path, '/checkouts');
      keys.push(opts.headers['Idempotency-Key']);
      return { data: { id, status: 'completed', paymentIntentId: 'pi_abc' } };
    },
  };
  await startCheckout(api, items, 'a', storage);
  const finalize = {
    post: async (path) => {
      assert.equal(path, '/checkouts/' + id + '/finalize');
      return {
        data: {
          id: 23,
          payment_intent_id: 'pi_abc',
          payment_status: 'Aprovado',
        },
      };
    },
  };
  await assert.rejects(finalizeCheckout(finalize, id, 'pi_wrong', storage));
  await startCheckout(api, items, 'a', storage);
  assert.equal(keys[0], keys[1]);
  assert.equal(
    (await finalizeCheckout(finalize, id, 'pi_abc', storage)).userId,
    'a',
  );
  await startCheckout(api, items, 'a', storage);
  assert.notEqual(keys[1], keys[2]);
});
test('Retorno inválido não envia requisição', async () => {
  await assert.rejects(
    finalizeCheckout({}, '../', 'pi_abc', memory()),
    /inválida/,
  );
});

test('Valores em reais são enviados em centavos inteiros', () => {
  assert.equal(toCents(25), 2500);
  assert.equal(toCents(19.99), 1999);
  assert.equal(toCents(0.29), 29);
});

test('Falha no armazenamento local não invalida pedido aprovado', async () => {
  const api = {
    post: async () => ({
      data: { id: 25, payment_intent_id: 'pi_ok', payment_status: 'Aprovado' },
    }),
  };
  await assert.doesNotReject(
    finalizeCheckout(api, id, 'pi_ok', {
      getItem() {
        throw new Error('blocked');
      },
    }),
  );
});
