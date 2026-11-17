import React, { useState, useEffect } from 'react';
import styles from './Students.module.css';

export default function Students({ onCountChange }) {
  const [students, setStudents] = useState([
    { id: 1, name: 'Elena Rostova', courses: '3 courses', paid: true, isAdmin: false },
    { id: 2, name: 'Marcus Chen', courses: '5 courses', paid: false, isAdmin: false },
    { id: 3, name: 'Sophia Williams', courses: '2 courses', paid: true, isAdmin: true },
  ]);

  useEffect(() => {
    onCountChange?.(students.length);
  }, [students]);

  const addStudent = () => {
    const name = prompt('Enter student name:');
    if (!name) return;
    setStudents([...students, { id: Date.now(), name, courses: '0 courses', paid: false, isAdmin: false }]);
  };

  const togglePaid = (id) => {
    setStudents(students.map((s) => (s.id === id ? { ...s, paid: !s.paid } : s)));
  };

  const toggleAdmin = (id) => {
    setStudents(students.map((s) => (s.id === id ? { ...s, isAdmin: !s.isAdmin } : s)));
  };

  const deleteStudent = (id) => {
    setStudents(students.filter((s) => s.id !== id));
  };

  return (
    <div>
      <div className={styles.cardHeader}>
        <h3>Students</h3>
        <button className={styles.btnPrimary} onClick={addStudent}>+ Add Student</button>
      </div>

      <div className={styles.tableScroll}>
        <table className={styles.cleanTable}>
          <thead>
            <tr>
              <th>STUDENT / NAME</th>
              <th>COURSES</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id}>
                <td>
                  <div className={styles.primaryText}>{student.name}</div>
                  {student.isAdmin && <span className={styles.pillBlue}>Admin</span>}
                </td>
                <td>
                  <span className={styles.pillLight}>{student.courses}</span>
                </td>
                <td>
                  <div className={styles.btnGroup}>
                    <button
                      className={`${styles.btnAction} ${student.paid ? styles.btnPaid : ''}`}
                      onClick={() => togglePaid(student.id)}
                    >
                      {student.paid ? 'Paid ✓' : 'Set Paid'}
                    </button>
                    <button
                      className={styles.btnAction}
                      onClick={() => toggleAdmin(student.id)}
                    >
                      {student.isAdmin ? 'Remove Admin' : 'Make Admin'}
                    </button>
                    <button
                      className={styles.btnDelete}
                      onClick={() => deleteStudent(student.id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
