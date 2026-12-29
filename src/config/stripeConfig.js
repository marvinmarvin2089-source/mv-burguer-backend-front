import { checkoutEnabled } from './checkout';
import { loadStripe } from '@stripe/stripe-js/pure'

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
const stripePromise = checkoutEnabled ? loadStripe(publishableKey) : null

export default stripePromise
