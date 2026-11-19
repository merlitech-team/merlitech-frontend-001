import React, { useEffect, useState } from 'react';
import styles from './payment.module.css';
import { fetchCourses } from '../toBackE/lesFromBE';
import { getCash } from '../cashe';

export default function Payment() {
  const [loading, setLoading] = useState(false);
  const [courseCount, setCourseCount] = useState(0);
  const [complaint, setComplaint] = useState('');

  const user = getCash('user');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);

    try {
      const response = await fetchCourses(true);

      if (response.success) {
        const enrolledCourses = Array.isArray(response.data)
          ? response.data
          : [];

        setCourseCount(enrolledCourses.length);
      }
    } finally {
      setLoading(false);
    }
  }
  let totalAmount=0;
  if(courseCount==0){
      totalAmount = "3000, reg fee";
  }else{
      totalAmount = courseCount * 10000;
  }
    

  function sendPaymentEmail() {
    const subject = 'Course Payment Notification';

    const body = `
Student Name: ${user?.name || ''}
Student Email: ${user?.email || ''}
Courses Enrolled: ${courseCount}
Amount Overdue: MWK ${totalAmount.toLocaleString()}
Transaction Reference:
`;

    window.location.href = `mailto:merlitech.jb@gmail.com?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  }

  function sendPaymentWhatsApp() {
    const message = `
PAYMENT NOTIFICATION

Student Name: ${user?.name || ''}
Student Email: ${user?.email || ''}
Courses Enrolled: ${courseCount}
Amount Overdue: MWK ${totalAmount.toLocaleString()}
Transaction Reference:
`;

    window.open(
      `https://wa.me/0986416261?text=${encodeURIComponent(message)}`,
      '_blank'
    );
  }

  function sendComplaintEmail() {
    if (!complaint.trim()) {
      alert('Please enter a complaint first.');
      return;
    }

    const subject = 'Student Complaint';

    const body = `
Student Name: ${user?.name || ''}
Student Email: ${user?.email || ''}
Courses Enrolled: ${courseCount}

Complaint:
${complaint}
`;

    window.location.href = `mailto:payments@merlitech.com?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  }

  function sendComplaintWhatsApp() {
    if (!complaint.trim()) {
      alert('Please enter a complaint first.');
      return;
    }

    const message = `
STUDENT COMPLAINT

Student Name: ${user?.name || ''}
Student Email: ${user?.email || ''}
Courses Enrolled: ${courseCount}

Complaint:
${complaint}
`;

    window.open(
      `https://wa.me/265991234567?text=${encodeURIComponent(message)}`,
      '_blank'
    );
  }

  if (loading) {
    return <div className={styles.loading}>Loading...</div>;
  }

  return (
    <div className={styles.paymentPage}>
      <div className={styles.paymentCard}>
        <h2>Payment Information</h2>

        <div className={styles.detailRow}>
          <span>Bank Name</span>
          <strong>National Bank</strong>
        </div>

        <div className={styles.detailRow}>
          <span>Account Name</span>
          <strong>MerliTech Training</strong>
        </div>

        <div className={styles.detailRow}>
          <span>Account Number</span>
          <strong>1234567890</strong>
        </div>

        <div className={styles.detailRow}>
          <span>Airtel Money</span>
          <strong>0986416261</strong>
        </div>

        <div className={styles.detailRow}>
          <span>TNM Mpamba</span>
          <strong>0894943540</strong>
        </div>

        <div className={styles.detailRow}>
          <span>Courses Enrolled</span>
          <strong>{courseCount}</strong>
        </div>

        <div className={styles.detailRow}>
          <span>Fee Per Course</span>
          <strong>MWK 10,000</strong>
        </div>

        <div className={styles.totalRow}>
          TOTAL OVERDUE: MWK {totalAmount.toLocaleString()}
        </div>

        <div className={styles.actions}>
          <button
            className={styles.emailBtn}
            onClick={sendPaymentEmail}
          >
            Send Via Email
          </button>

          <button
            className={styles.whatsappBtn}
            onClick={sendPaymentWhatsApp}
          >
            Send Via WhatsApp
          </button>
        </div>
      </div>

      <div className={styles.complaintCard}>
        <h3>Complaint / Support</h3>

        <textarea
          value={complaint}
          onChange={e => setComplaint(e.target.value)}
          placeholder="Describe your issue here..."
        />

        <div className={styles.actions}>
          <button
            className={styles.emailBtn}
            onClick={sendComplaintEmail}
          >
            Email Complaint
          </button>

          <button
            className={styles.whatsappBtn}
            onClick={sendComplaintWhatsApp}
          >
            WhatsApp Complaint
          </button>
        </div>
      </div>
    </div>
  );
}
