import React, { useState, useEffect } from 'react';
import styles from './Accounts.module.css';

export default function Accounts({ onBalanceChange }) {
  const [balance, setBalance] = useState(1250000);
  const [amount, setAmount] = useState('');

  useEffect(() => {
    onBalanceChange?.(balance);
  }, [balance]);

  const handleDeposit = (e) => {
    e.preventDefault();
    const value = parseFloat(amount);
    if (!value || value <= 0) return;
    setBalance((prev) => prev + value);
    setAmount('');
  };

  const handleWithdraw = (e) => {
    e.preventDefault();
    const value = parseFloat(amount);
    if (!value || value <= 0) return;
    if (value > balance) {
      alert('Insufficient balance');
      return;
    }
    setBalance((prev) => prev - value);
    setAmount('');
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.balanceBox}>
        <span className={styles.label}>Current Balance</span>
        <h2 className={styles.balanceAmount}>MWK {balance.toLocaleString()}</h2>
      </div>

      <form className={styles.actionForm} onSubmit={(e) => e.preventDefault()}>
        <input
          type="number"
          min="1"
          placeholder="Enter amount (MWK)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className={styles.amountInput}
        />

        <div className={styles.btnRow}>
          <button type="button" onClick={handleDeposit} className={styles.btnDeposit}>
            + Deposit
          </button>
          <button type="button" onClick={handleWithdraw} className={styles.btnWithdraw}>
            − Withdraw
          </button>
        </div>
      </form>
    </div>
  );
}
