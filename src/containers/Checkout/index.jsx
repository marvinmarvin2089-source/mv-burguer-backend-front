import { formatPrice } from '../../utils/formatPrice';
import { Elements } from "@stripe/react-stripe-js";
import { useLocation } from "react-router-dom";

import stripePromise from "../../config/stripeConfig";
import { CheckoutForm } from "../../components";

export function Checkout() {
    const location = useLocation();

    const clientSecret = location.state?.clientSecret;

    if (!stripePromise || !clientSecret || !location.state.checkoutId) {
        return <div>Pagamento indisponível. Volte ao carrinho ou consulte Meus pedidos.</div>;
    }

    return (
        <Elements
            stripe={stripePromise}
            options={{ clientSecret }}
        >
            <p role="note">Demonstração sem cobrança ou entrega. Use apenas cartões de teste do Stripe.</p>
            <p>Total simulado {formatPrice(location.state.amount)}</p>
            <CheckoutForm checkoutId={location.state.checkoutId} />
        </Elements>
    );
}
