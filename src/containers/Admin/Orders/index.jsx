import { toast } from 'react-toastify';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import { Row } from './row';
import { useEffect, useState } from 'react';
import { api } from '../../../services/api';
import { FilterOption, Filter } from './styles';
import { orderStatusOptions } from './orderStatus';

export function Orders() {
  const [orders, setOrders] = useState([]);
  const [activeStatus, setActiveStatus] = useState(0);

  useEffect(() => {
    async function loadOrders() {
      const { data } = await api.get('orders');

      setOrders(data);
    }

    loadOrders().catch(() =>
      toast.error('Falha ao carregar os dados. Tente novamente.'),
    );
  }, []);

  function createData(order) {
    return {
      name: order.user?.name || 'Cliente',
      orderId: order.id,
      date: order.createdAt,
      status: order.status,
      paymentStatus: order.payment_status,
      products: Array.isArray(order.products)
        ? order.products.filter(Boolean)
        : [],
    };
  }

  const filter = orderStatusOptions.find((item) => item.id === activeStatus);
  const rows = orders
    .filter((order) => !activeStatus || order.status === filter.value)
    .map(createData);

  return (
    <>
      <Filter>
        {orderStatusOptions.map((status) => (
          <FilterOption
            key={status.id}
            onClick={() => setActiveStatus(status.id)}
            $isActiveStatus={activeStatus === status.id}
          >
            {status.label}
          </FilterOption>
        ))}
      </Filter>
      <TableContainer
        component={Paper}
        sx={{
          width: '100%',
          overflowX: 'auto',
          borderRadius: '12px',
        }}
      >
        <Table
          aria-label="collapsible table"
          sx={{
            minWidth: 850,
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell />
              <TableCell>Pedido</TableCell>
              <TableCell>Cliente</TableCell>
              <TableCell>Data do Pedido</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Pagamento</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <Row key={row.orderId} row={row} setOrders={setOrders} />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}
