import React, { useEffect, useState } from 'react';
import styles from './payment.module.css';

import {
  getPaymentInfo,
  startPayment,
} from '../toBackE/payFromBE';

export default function Payment() {
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  const [paymentInfo, setPaymentInfo] =
    useState(null);

  const [complaint, setComplaint] =
    useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);

      const res =
        await getPaymentInfo();

      if (res.success) {
        setPaymentInfo(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handlePayment() {
    try {
      if (!paymentInfo) return;

      setPaying(true);

       const response =
          await startPayment(
            paymentInfo.totalAmount
          );

        console.log(
          'START PAYMENT RESPONSE:',
          response
        );

      if (!response.success) {
        alert(
          response.message ||
            'Failed to initialize payment'
        );
        return;
      }

      console.log(
        'Payment Response:',
        response
      );

      const checkoutUrl =
        response.paymentData?.checkout_url ||
        response.paymentData?.data
          ?.checkout_url ||
        response.paymentData
          ?.authorization_url ||
        response.paymentData?.data
          ?.authorization_url;

      if (!checkoutUrl) {
        alert(
          'Checkout URL not received'
        );

        return;
      }

      window.location.href =
        checkoutUrl;
    } catch (err) {
      console.error(err);

      alert('Unable to start payment');
    } finally {
      setPaying(false);
    }
  }

  function sendComplaintEmail() {
    if (!complaint.trim()) {
      alert(
        'Please enter a complaint.'
      );
      return;
    }

    const subject =
        'Student Complaint';
        const body = `
        Student Name:
        ${paymentInfo?.name || ''}
        Student Email:
        ${paymentInfo?.email || ''}
        Complaint:
        ${complaint}
`;

    window.location.href =
      `mailto:merlitech.jb@gmail.com?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;
  }

  function sendComplaintWhatsApp() {
    if (!complaint.trim()) {
      alert(
        'Please enter a complaint.'
      );
      return;
    }

    const message = `
            STUDENT COMPLAINT
            Student Name:
            ${paymentInfo?.name || ''}
            Student Email: ${paymentInfo?.email || ''}
            Complaint: ${complaint}
            `;

    window.open(
      `https://wa.me/265986416261?text=${encodeURIComponent(
        message
      )}`,
      '_blank'
    );
  }

  if (loading) {
    return (
      <div className={styles.loading}>
        Loading...
      </div>
    );
  }

  return (
    <div className={styles.paymentPage}>
      <div className={styles.paymentCard}>
        <h2>Payment Information</h2>

        <div className={styles.detailRow}>
          <span>Student</span>
          <strong>
            {paymentInfo?.name}
          </strong>
        </div>

        <div className={styles.detailRow}>
          <span>Email</span>
          <strong>
            {paymentInfo?.email}
          </strong>
        </div>

        <div className={styles.detailRow}>
          <span>
            Courses Enrolled
          </span>
          <strong>
            {paymentInfo?.courseCount}
          </strong>
        </div>

        <div className={styles.detailRow}>
          <span>
            Fee Per Course
          </span>
          <strong>
            MWK 10,000
          </strong>
        </div>

        <div className={styles.totalRow}>
          TOTAL DUE: MWK{' '}
          {paymentInfo?.totalAmount?.toLocaleString()}
        </div>

        <div className={styles.actions}>
          <button
            className={styles.payBtn}
            onClick={handlePayment}
            disabled={paying}
          >
            {paying
              ? 'Starting Payment...'
              : `Pay Now - MWK ${paymentInfo?.totalAmount?.toLocaleString()}`}
          </button>
        </div>
      </div>

      <div className={styles.complaintCard}>
        <h3>
          Complaint / Support
        </h3>

        <textarea
          value={complaint}
          onChange={e =>
            setComplaint(
              e.target.value
            )
          }
          placeholder="Describe your issue here..."
        />

        <div className={styles.actions}>
          <button
            className={
              styles.emailBtn
            }
            onClick={
              sendComplaintEmail
            }
          >
            Email Complaint
          </button>

          <button
            className={
              styles.whatsappBtn
            }
            onClick={
              sendComplaintWhatsApp
            }
          >
            WhatsApp Complaint
          </button>
        </div>
      </div>
    </div>
  );
}