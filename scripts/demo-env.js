export function validateDemo(env) {
  const allowed = ['VITE_API_URL', 'VITE_STRIPE_PUBLISHABLE_KEY', 'VITE_CHECKOUT_ENABLED'];
  if (Object.keys(env).some(key => key.startsWith('VITE_') && !allowed.includes(key))) {
    throw new Error('Variável pública inesperada. Revise as variáveis VITE_ antes da publicação.');
  }
  const origin = new URL(env.VITE_API_URL);
  if (origin.protocol !== 'https:' || ![origin.origin, origin.origin + '/'].includes(env.VITE_API_URL) ||
      !origin.hostname.includes('.') || origin.hostname.endsWith('.invalid') ||
      origin.hostname.endsWith('.') || origin.hostname.startsWith('127.')) {
    throw new Error('Configure uma origem HTTPS válida para a API.');
  }
  if (env.VITE_CHECKOUT_ENABLED === 'false') {
    if (env.VITE_STRIPE_PUBLISHABLE_KEY || origin.hostname === 'mvburguerback.onrender.com') {
      throw new Error('A demonstração isolada exige API própria e nenhuma chave Stripe.');
    }
    return;
  }
  if (env.VITE_CHECKOUT_ENABLED !== undefined && env.VITE_CHECKOUT_ENABLED !== 'true') {
    throw new Error('Configuração de checkout inválida.');
  }
  if (!/^pk_test_[a-zA-Z0-9]{16,}$/.test(env.VITE_STRIPE_PUBLISHABLE_KEY ?? '')) {
    throw new Error('A demonstração exige uma chave pública de teste do Stripe.');
  }
}
