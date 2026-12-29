import styled from 'styled-components';

const Notice = styled.p`
  max-width: 32rem;
  margin: 1.25rem auto;
  padding: 0.9rem 1rem;
  background: #faf5fc;
  border-inline-start: 3px solid #9758a6;
  border-radius: 8px;
  color: #5c2669;
  font: 400 0.9rem/1.55 Poppins, sans-serif;
`;

export function DemoNotice() {
  return <Notice role="status">Ambiente demonstrativo — pagamentos temporariamente indisponíveis.</Notice>;
}
