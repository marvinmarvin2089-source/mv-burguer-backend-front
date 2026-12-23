import { imageProps } from '../../utils/image';

import PropTypes from 'prop-types';

import { useCart } from '../../hooks/UseCart';

import { Container, CardImage } from './styles';

import { CartButton } from '../CartButton';

export function CardProduct({ product }) {
    const { putProductInCart } = useCart();

    return (
        <Container>

            <CardImage
                {...imageProps(product.url)}
                alt={product.name}
            />

            <div>
                <p>{product.name}</p>

                <strong>
                    {product.currencyValue}
                </strong>
            </div>

            <CartButton onClick={() => putProductInCart(product)}>Adicionar ao Carrinho</CartButton>

        </Container>
    );
}

CardProduct.propTypes = {
    product: PropTypes.object,
};
