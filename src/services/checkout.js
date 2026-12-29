export function cartSignature(items) {
  return JSON.stringify(
    items
      .map(({ id, quantity }) => ({ id, quantity }))
      .sort((a, b) => a.id - b.id),
  );
}

export async function startCheckout(api, items, userId, storage) {
  const signature = cartSignature(items);
  const key = 'checkout:' + userId + ':' + signature;
  const attempt = storage.getItem(key) || crypto.randomUUID();
  storage.setItem(key, attempt);
  const { data: checkout } = await api.post(
    '/checkouts',
    { products: JSON.parse(signature) },
    { headers: { 'Idempotency-Key': attempt } },
  );
  storage.setItem(
    'attempt:' + checkout.id,
    JSON.stringify({ key, attempt, signature, userId }),
  );
  if (checkout.status === 'completed') {
    return {
      checkoutId: checkout.id,
      paymentIntentId: checkout.paymentIntentId,
      status: 'succeeded',
    };
  }
  const { data } = await api.post('/checkouts/' + checkout.id + '/payment');
  return data;
}

export async function finalizeCheckout(
  api,
  checkoutId,
  paymentIntentId,
  storage,
) {
  if (
    !/^[0-9a-f-]{36}$/i.test(checkoutId) ||
    !/^pi_[a-zA-Z0-9]+$/.test(paymentIntentId)
  )
    throw new Error('Referência inválida');
  const { data } = await api.post('/checkouts/' + checkoutId + '/finalize', {
    paymentIntentId,
  });
  if (
    !data.id ||
    data.payment_intent_id !== paymentIntentId ||
    data.payment_status !== 'Aprovado'
  )
    throw new Error('Pedido não confirmado');
  const ref = 'attempt:' + checkoutId;
  try {
    const record = JSON.parse(storage.getItem(ref));
    if (record && storage.getItem(record.key) === record.attempt) {
      storage.removeItem(record.key);
      storage.removeItem(ref);
      return record;
    }
  } catch {
    // A confirmação da API continua válida se o armazenamento local falhar.
  }
}
