
import { firebaseReady } from './lib/firebase';
import BudgetDashboard from './features/budget/BudgetDashboard';
import PaycheckDrawer from './features/budget/PaycheckDrawer';
import ReceiptUpload from './features/receipts/Upload';
import PaystubUpload from './features/paystubs/Upload';
import Health from './features/health/Health';

export default function App() {
  const ready = firebaseReady();
  return (
    <div style={{ padding: 16, display: 'grid', gap: 16 }}>
      <h1>ShiftMoney UI alive ✅</h1>

      {!ready && (
        <div style={{ border: '1px solid #fbbf24', background: '#fffbeb', padding: 12, borderRadius: 8 }}>
          <b>Firebase not configured.</b>
          <div style={{ fontSize: 12, marginTop: 4 }}>
            Set <code>VITE_FIREBASE_CONFIG</code> in <code>apps/web/.env.local</code> or define
            <code>window.__FIREBASE_CONFIG__</code> in DevTools and reload.
          </div>
        </div>
      )}

      {ready && (
        <>
          <Health />
          <PaycheckDrawer />
          <BudgetDashboard />
          <ReceiptUpload />
          <PaystubUpload />
        </>
      )}
    </div>
  );
}
