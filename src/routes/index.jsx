import { Route, Routes } from 'react-router-dom';

import { lazy, Suspense } from 'react';
const Cart = lazy(() =>
  import('../containers/Cart').then((module) => ({ default: module.Cart })),
);
const Home = lazy(() =>
  import('../containers/Home').then((module) => ({ default: module.Home })),
);
const Login = lazy(() =>
  import('../containers/Login').then((module) => ({ default: module.Login })),
);
const Menu = lazy(() =>
  import('../containers/Menu').then((module) => ({ default: module.Menu })),
);
const Register = lazy(() =>
  import('../containers/Register').then((module) => ({
    default: module.Register,
  })),
);
const Checkout = lazy(() =>
  import('../containers/Checkout').then((module) => ({
    default: module.Checkout,
  })),
);
const CompletePayment = lazy(() =>
  import('../containers/CompletePayment').then((module) => ({
    default: module.CompletePayment,
  })),
);
const MyOrders = lazy(() =>
  import('../containers/MyOrders').then((module) => ({
    default: module.MyOrders,
  })),
);
const Orders = lazy(() =>
  import('../containers/Admin/Orders').then((module) => ({
    default: module.Orders,
  })),
);
const NewProduct = lazy(() =>
  import('../containers/Admin/NewProduct').then((module) => ({
    default: module.NewProduct,
  })),
);
const EditProduct = lazy(() =>
  import('../containers/Admin/EditProduct').then((module) => ({
    default: module.EditProduct,
  })),
);
const Products = lazy(() =>
  import('../containers/Admin/Products').then((module) => ({
    default: module.Products,
  })),
);
import { checkoutEnabled } from '../config/checkout';
import { DemoNotice } from '../components/DemoNotice';
import { UserLayout } from '../layouts/UserLayout';
import { AdminLayout } from '../layouts/AdminLayout';

export function Router() {
  return (
    <Suspense fallback={<p role="status">Carregando...</p>}>
      <Routes>
        <Route path="/" element={<UserLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/cardapio" element={<Menu />} />
          <Route path="/carrinho" element={<Cart />} />
          <Route path="/checkout" element={checkoutEnabled ? <Checkout /> : <DemoNotice />} />
          <Route path="/complete-payment" element={checkoutEnabled ? <CompletePayment /> : <DemoNotice />} />
          <Route path="/meus-pedidos" element={<MyOrders />} />
        </Route>

        <Route path="/admin" element={<AdminLayout />}>
          <Route path="/admin/pedidos" element={<Orders />} />
          <Route path="/admin/novo-produto" element={<NewProduct />} />
          <Route path="/admin/editar-produto" element={<EditProduct />} />
          <Route path="/admin/produtos" element={<Products />} />
        </Route>

        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Register />} />
      </Routes>
    </Suspense>
  );
}
