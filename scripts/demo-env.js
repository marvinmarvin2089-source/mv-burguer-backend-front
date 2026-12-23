export function validateDemo(env) {
  const allowed = ['VITE_API_URL', 'VITE_STRIPE_PUBLISHABLE_KEY'];
  if (Object.keys(env).some(key => key.startsWith('VITE_') && !allowed.includes(key))) {
    throw new Error('Variável pública inesperada. Revise as variáveis VITE_ antes da publicação.');
  }
  if (!/^pk_test_[a-zA-Z0-9]{16,}$/.test(env.VITE_STRIPE_PUBLISHABLE_KEY ?? '')) {
    throw new Error('A demonstração exige uma chave pública de teste do Stripe.');
  }
  if (!/^https:\/\/mvburguerback\.onrender\.com\/?$/.test(env.VITE_API_URL ?? '')) {
    throw new Error('Configure VITE_API_URL com a origem HTTPS do backend MV Burguer.');
  }
}
