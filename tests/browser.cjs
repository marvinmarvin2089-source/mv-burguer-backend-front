/* global process, URL, window, sessionStorage, localStorage, document, console */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const server = await (
    await import('vite')
  ).preview({ preview: { host: '127.0.0.1', port: 4189, strictPort: true } });
  let b;
  try {
    b = await chromium.launch({ channel: 'chrome', headless: true });
    for (const width of [390, 1440]) {
      const p = await b.newPage({ viewport: { width, height: 850 } });
      p.setDefaultTimeout(10000);
      const origin = 'http://127.0.0.1:4189';
      const id = '11111111-1111-4111-8111-111111111111';
      let updates = 0;
      const order = {
        id: 23,
        user: { name: 'Demo' },
        status: 'Pedido recebido',
        createdAt: new Date().toISOString(),
        products: [
          {
            name: 'Teste',
            price: 1000,
            id: 1,
            quantity: 1,
            url: 'http://localhost:3001/products-files/teste.jpg',
          },
          {
            name: 'Teste2',
            price: 500,
            id: 2,
            quantity: 1,
            url: 'https://img.invalid/file.jpg',
          },
        ],
      };
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      await p.route('**/*', (r) => {
        const u = new URL(r.request().url());
        if (u.href === 'https://img.invalid/current.svg')
          return r.fulfill({
            contentType: 'image/svg+xml',
            body: '<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30"></svg>',
          });
        if (u.origin === origin) return r.continue();
        if (u.hostname !== 'api.invalid') return r.abort();
        const path = u.pathname;
        return r.fulfill({
          status:
            r.request().method() === 'OPTIONS'
              ? 200
              : path === '/sessions'
                ? 401
                : path === '/orders/23' && ++updates === 1
                  ? 500
                  : 200,
          headers: {
            'access-control-allow-origin': '*',
            'access-control-allow-headers': '*',
            'access-control-allow-methods': 'GET,POST,PUT,OPTIONS',
          },
          json:
            path === '/products'
              ? [
                  {
                    id: 1,
                    name: 'Outro produto',
                    url: 'https://img.invalid/current.svg',
                  },
                  {
                    id: 2,
                    name: 'Teste2',
                    url: 'https://img.invalid/current.svg',
                  },
                ]
              : path === '/orders'
                ? [order]
                : path === '/checkouts'
                  ? { id }
                  : path.endsWith('/payment')
                    ? {
                        checkoutId: id,
                        paymentIntentId: 'pi_mock',
                        status: 'requires_payment_method',
                        clientSecret: 'mock',
                        amount: 2000,
                      }
                    : path.endsWith('/finalize')
                      ? {
                          id: 23,
                          payment_intent_id: 'pi_mock',
                          payment_status: 'Aprovado',
                        }
                      : [],
        });
      });
      await p.addInitScript((products) => {
        window.Stripe = () => ({
          elements: () => ({
            create: () => ({ mount() {}, on() {}, destroy() {}, update() {} }),
          }),
          createToken() {},
          createPaymentMethod() {},
          confirmCardPayment() {},
          confirmPayment: async () => ({
            paymentIntent: { id: 'pi_mock', status: 'succeeded' },
          }),
        });
        if (!sessionStorage.seeded) {
          localStorage.setItem(
            'devburger:userData',
            JSON.stringify({
              id: 'demo',
              name: 'Demo',
              admin: true,
              token: 'mock',
            }),
          );
          localStorage.setItem('devburger:cartInfo', JSON.stringify(products));
          sessionStorage.seeded = '1';
        }
      }, order.products);
      for (const path of [
        '/meus-pedidos',
        '/admin/pedidos',
        '/carrinho',
        '/login',
      ]) {
        await p.goto(origin + path);
        if (path.includes('pedidos')) {
          if (path.includes('admin')) await p.getByLabel('expand row').click();
          await p.waitForFunction(
            () =>
              document.querySelectorAll('img[src="/produto-indisponivel.svg"]')
                .length === 1 &&
              Array.from(document.images).some(
                (img) =>
                  img.src === 'https://img.invalid/current.svg' &&
                  img.naturalWidth === 30,
              ),
            null,
            { timeout: 5000 },
          );
          if (path.includes('admin')) {
            await p.getByRole('combobox').click();
            await p.getByRole('option', { name: 'Em preparação' }).click();
            await p.getByText(/Não foi possível atualizar/).waitFor();
            await p.getByRole('combobox').click();
            await p.getByRole('option', { name: 'Em preparação' }).click();
            await p
              .locator('tbody')
              .getByText('Em preparação', { exact: true })
              .waitFor();
            assert.equal(updates, 2);
          }
        }
        assert.equal(
          await p.evaluate(() => document.documentElement.scrollWidth),
          width,
        );
        console.log(width, path);
        if (path === '/carrinho') {
          await p.getByText('Finalizar Pedido').click();
          await p.getByText(/Demonstração sem cobrança/).waitFor();
          await p.getByRole('button', { name: 'Pagar', exact: true }).click();
          await p.getByText('Pedido confirmado!').waitFor();
          assert.equal(
            await p.evaluate(() => localStorage.getItem('devburger:cartInfo')),
            '[]',
          );
        }
        if (path === '/login') {
          await p.locator('input').first().fill('demo@example.org');
          await p.locator('input').nth(1).fill('demo1234');
          await p.locator('form button').first().click();
          await p.getByText('Email ou senha incorretos.').waitFor();
        }
      }
      assert.deepEqual(errors, []);
      await p.close();
    }
  } finally {
    await b?.close();
    server.httpServer.close();
  }
})().catch((e) => {
  console.log(e.message.slice(0, 500));
  process.exitCode = 1;
});
