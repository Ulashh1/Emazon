import { Container } from '@mui/material';
import { CartList } from './components/CartList';
import { CartSummary } from './components/CartSummary';

const CartPage = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <CartList />
      <CartSummary />
    </Container>
  );
};

export default CartPage;
