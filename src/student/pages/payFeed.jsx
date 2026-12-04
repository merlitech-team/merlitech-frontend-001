import { useEffect } from 'react';
import { apiReq } from '../toBackend/api';

export default function PaymentSuccess() {
  useEffect(() => {
    async function verifyPayment() {
      try {
        const params =
          new URLSearchParams(
            window.location.search
          );

        const tx_ref =
          params.get('tx_ref');

        if (!tx_ref) {
          window.location.href = '/';
          return;
        }

        await apiReq(
          `/merlitech/payments/verify/${tx_ref}`,
          {
            method: 'GET',
          }
        );

        setTimeout(() => {
          window.location.href = '/';
        }, 2000);

      } catch (err) {
        console.error(err);
      }
    }

    verifyPayment();
  }, []);

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div>
        <h2>
          Verifying Payment...
        </h2>

        <p>
          Please wait while we
          confirm your payment.
        </p>
      </div>
    </div>
  );
}