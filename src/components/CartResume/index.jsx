import { checkoutEnabled } from '../../config/checkout';
import { DemoNotice } from '../DemoNotice';
import { startCheckout } from '../../services/checkout';
import { useUser } from '../../hooks/UseUser';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { api } from '../../services/api';
import { useCart } from '../../hooks/UseCart';
import { formatPrice } from '../../utils/formatPrice';
import { Container } from './styles';
import { Button } from '../Button';

export function CartResume() {
    const [finalPrice, setFinalPrice] = useState(0);
    const [deliveryTax] = useState(500);

    const navigate = useNavigate();

    const { userInfo } = useUser();
    const [busy,setBusy] = useState(false);
    const { cartProducts } = useCart();

    useEffect(() => {
        const sumAllItems = cartProducts.reduce((acc, current) => {
            return current.price * current.quantity + acc;
        }, 0);
        setFinalPrice(sumAllItems);
    }, [cartProducts]);

    const submitOrder = async () => {
        if (!cartProducts.length) {
            toast.info('Adicione pelo menos um produto ao carrinho.');
            return;
        }

        if (!checkoutEnabled || busy) return;
        if (!userInfo?.id) return navigate('/login');
        setBusy(true);
        try {
            const data = await startCheckout(api, cartProducts, userInfo.id, sessionStorage);
            if (['succeeded','processing'].includes(data.status)) {
                navigate('/complete-payment?checkout=' + data.checkoutId + '&payment_intent=' + data.paymentIntentId);
            } else {
                navigate('/checkout', { state: data });
            }
        } catch (error) {
            if (error.response?.status === 401) navigate('/login');
            else toast.error('Não foi possível abrir o pagamento. Confira Meus pedidos antes de tentar novamente.');
        } finally {
            setBusy(false);
        }
    };
    return (
        <div>
        <Container>
            <div className='container-top'>
                <h2 className='title'>Resumo do Pedido</h2>
                <p className='items'>Itens</p>
                <p className='items-price'>{formatPrice(finalPrice)}</p>
                <p className='delivery-tax'>Taxa de Entrega</p>
                <p className='delivery-tax-price'>{formatPrice(deliveryTax)}</p>
            </div>
            <div className='container-bottom'>
                <p>Total</p>
                <p>{formatPrice(finalPrice + deliveryTax)}</p>
            </div>
            
        </Container>
        {checkoutEnabled ? <Button disabled={busy} onClick={submitOrder}>Finalizar Pedido</Button> : <DemoNotice />}
        </div>
    );
}
