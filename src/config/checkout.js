const flag = import.meta.env.VITE_CHECKOUT_ENABLED;
export const checkoutEnabled = (flag === undefined || flag === 'true') &&
  Boolean(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY?.startsWith('pk_test_'));
