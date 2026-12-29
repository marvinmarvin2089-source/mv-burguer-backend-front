export const orderStatusOptions = [
  {
    id: 0,
    value: 'Todos',
    label: 'Todos',
  },
  {
    id: 1,
    value: 'Pedido recebido',
    label: 'Pedido recebido',
  },
  {
    id: 2,
    value: 'Em preparação',
    label: 'Em preparação',
  },
  {
    id: 3,
    value: 'A caminho',
    label: 'A caminho',
  },
  {
    id: 4,
    value: 'Entregue',
    label: 'Entregue',
  },
  {
    id: 5,
    value: 'Cancelado',
    label: 'Cancelado',
  },
];

export const nextStatuses = {
  'Pedido recebido': ['Em preparação', 'Cancelado'],
  'Em preparação': ['A caminho', 'Cancelado'],
  'A caminho': ['Entregue'],
};
