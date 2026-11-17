import React, { useState, useEffect } from 'react';
import styles from './Students.module.css';
import { getCash, setCash } from '../cashe';
import { apiReq } from '../toBackend/api';

export default function Students({ onCountChange }) {
  const [students, setStudents] = useState(() => getCash('admin_students', []));
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const getAuthHedaz = () => {
   
    const token ="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhZjQyNDMyY2U4OWQ3ZDUyMTcyZDk2YSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5NDM4NTA2MSwiZXhwIjoxNzk0NDcxNDYxfQ.C4yxF39WCqxubJ2CY7MH56CX8SoKm6U_nFj-dGUDWQo"
      
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  
  useEffect(() => {
    onCountChange?.(students.length);
  }, [students]);

  // tiyen tikatape mafana from backend
  async function fetchStudents() {
    setLoading(true);
    try {
      const response = await apiReq('/merlitech/allSt', {
        method: 'GET',
        headers: getAuthHedaz(),
      });
      if (response.success) {
        const list = Array.isArray(response.data)
          ? response.data
          : response.data?.students || response.data?.users || [];
        setStudents(list);
        setCash('admin_students', list);
      } else {
        console.error('Failed to load students:', response.err || response.data?.message);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStudents();
  }, []);

  // Toggle isPaid status
  async function togglePaid(student) {
    const studentId = student._id || student.id;
    const newPaidStatus = !student.isPaid;
    setUpdatingId(studentId);

    try {
      const response = await apiReq('/merlitech/makePaid', {
        method: 'PATCH',
        headers: getAuthHedaz(),
        body: JSON.stringify({ id: studentId, isPaid: newPaidStatus }),
      });

      if (response.success) {
        const updated = students.map((s) =>
          (s._id || s.id) === studentId ? { ...s, isPaid: newPaidStatus } : s
        );
        setStudents(updated);
        setCash('admin_students', updated);
      } else {
        alert(response.err || response.data?.message || 'Failed to update payment status.');
      }
    } finally {
      setUpdatingId(null);
    }
  }

  // Toggle Admin role
  async function toggleAdmin(student) {
    const studentId = student._id || student.id;
    const currentlyAdmin = student.isAdmin || student.role === 'admin';
    const newAdminStatus = !currentlyAdmin;
    setUpdatingId(studentId);

    try {
      const response = await apiReq('/merlitech/changeRole', {
        method: 'PATCH',
        headers: getAuthHedaz(),
        body: JSON.stringify({
          id: studentId,
          
          role: newAdminStatus ? 'admin' : 'student',
        }),
      });

      if (response.success) {
        const updated = students.map((s) =>
          (s._id || s.id) === studentId
            ? { ...s, isAdmin: newAdminStatus, role: newAdminStatus ? 'admin' : 'student' }
            : s
        );
        setStudents(updated);
        setCash('admin_students', updated);
      } else {
        alert(response.err || response.data?.message || 'Failed to update admin status.');
      }
    } finally {
      setUpdatingId(null);
    }
  }

  // kuwida zikutheka bhbh
  async function deleteStudent(studentId) {
   
    setDeletingId(studentId);
    console.log(studentId)
    try {
      const response = await apiReq('/merlitech/deleteUser', {
        method: 'POST',
        headers: getAuthHedaz(),
        body: JSON.stringify({ id: studentId }),
      });

      if (response.success) {
        const updated = students.filter((s) => (s._id || s.id) !== studentId);
        setStudents(updated);
        setCash('admin_students', updated);
      } else {
        alert(response.err || response.data?.message || 'Failed to delete student.');
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <div className={styles.cardHeader}>
        <h3>Students</h3>
      </div>

      <div className={styles.tableScroll}>
        {loading && students.length === 0 ? (
          <p style={{ padding: '1rem' }}>Loading students...</p>
        ) : (
          <table className={styles.cleanTable}>
            <thead>
              <tr>
                <th>STUDENT / NAME</th>
                <th>COURSES</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => {
                const studentId = student._id || student.id;
                const isAdmin = student.isAdmin || student.role === 'admin';
                const courseCount = Array.isArray(student.courses)
                  ? `${student.courses.length} courses`
                  : student.courses || '0 courses';

                return (
                  <tr key={studentId}>
                    <td>
                      <div className={styles.primaryText}>{student.name}</div>
                      {isAdmin && <span className={styles.pillBlue}>Admin</span>}
                    </td>
                    <td>
                      <span className={styles.pillLight}>{courseCount}</span>
                    </td>
                    <td>
                      <div className={styles.btnGroup}>
                        <button
                          className={`${styles.btnAction} ${student.isPaid ? styles.btnPaid : ''}`}
                          onClick={() => togglePaid(student)}
                          disabled={updatingId === studentId}
                        >
                          {student.isPaid ? 'Paid ✓' : 'Set Paid'}
                        </button>
                        <button
                          className={styles.btnAction}
                          onClick={() => toggleAdmin(student)}
                          disabled={updatingId === studentId}
                        >
                          {isAdmin ? 'Remove Admin' : 'Make Admin'}
                        </button>
                        <button
                          className={styles.btnDelete}
                          onClick={() => deleteStudent(studentId)}
                          disabled={deletingId === studentId}
                        >
                          {deletingId === studentId ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
