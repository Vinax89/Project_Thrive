import BudgetDashboard from './features/budget/BudgetDashboard';
import PaycheckDrawer from './features/budget/PaycheckDrawer';
export default function App(){
  return (
    <div style={{ padding: 16, display:'grid', gap: 16 }}>
      <h1>ShiftMoney</h1>
      <PaycheckDrawer />
      <BudgetDashboard />
    </div>
  );
}
