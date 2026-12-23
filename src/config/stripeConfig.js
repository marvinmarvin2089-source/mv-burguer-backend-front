import { loadStripe } from '@stripe/stripe-js'

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
const stripePromise = publishableKey?.startsWith("pk_test_") ? loadStripe(publishableKey) : null

export default stripePromise
