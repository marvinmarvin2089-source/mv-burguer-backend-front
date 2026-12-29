import { useState } from 'react';
import {
  PaymentElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

import { Container } from './styles';
export function CheckoutForm({ checkoutId }) {
  const navigate = useNavigate();

  const stripe = useStripe();
  const elements = useElements();

  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading || !stripe || !elements) {
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/complete-payment?checkout=${checkoutId}`,
        },
        redirect: 'if_required',
      });

      if (error) {
        setErrorMessage(error.message);
        toast.error(error.message);
        return;
      }

      if (['succeeded', 'processing'].includes(paymentIntent?.status)) {
        navigate(
          '/complete-payment?checkout=' +
            checkoutId +
            '&payment_intent=' +
            paymentIntent.id,
          { replace: true },
        );
      } else {
        toast.info('Pagamento ainda não confirmado. Consulte Meus pedidos.');
      }
    } catch {
      setErrorMessage(
        'Não foi possível confirmar o pagamento. Confira Meus pedidos antes de tentar novamente.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <form onSubmit={handleSubmit}>
        <PaymentElement />

        {errorMessage && <p className="error-message">{errorMessage}</p>}

        <button disabled={!stripe || loading}>
          {loading ? 'Processando...' : 'Pagar'}
        </button>
      </form>
    </Container>
  );
}
