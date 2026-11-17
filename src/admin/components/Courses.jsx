import React, { useState, useEffect } from 'react';
import styles from './Courses.module.css';
import { getCash, setCash } from '../cashe';
import { apiReq } from '../toBackend/api';

export default function Courses({ onCountChange }) {
  const [courses, setCourses] = useState(() => getCash('admin_courses', []));
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Modal & Form State
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [description, setDescription] = useState('');

  const getAuthHedaz = () => {
    const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhZjAzMTcyNmI5MWFjZGI0MmNlZDdlMiIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5NDI5ODkzNSwiZXhwIjoxNzk0Mzg1MzM1fQ.P9aNID_E_JhpKoKacVw6Geikv_WdZ1p_J5eVvw8wlVA"; //getCash('token', '') || getCash('user', {})?.token || '';
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  };

  // awa aziwerenga ma course after any change
  useEffect(() => {
    onCountChange?.(courses.length);
  }, [courses]);

  // awa azitenga ma course from back end
  async function fetchCourses() {
    setLoading(true);
    try {
      const response = await apiReq('/merlitech/courses', {
        method: 'GET',
        headers: getAuthHedaz(),
      });

      if (response.success) {
        const list = Array.isArray(response.data)
          ? response.data
          : response.data?.courses || [];
        setCourses(list);
        setCash('admin_courses', list);
      } else {
        console.error('Failed to load courses:', response.err || response.data?.message);
      }
      
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCourses();
  }, []);

  // Open & close helpers
  const openAddDialog = () => {
    setTitle('');
    setCourseCode('');
    setDescription('');
    setShowModal(true);
  };

  const closeAddDialog = () => {
    if (!adding) setShowModal(false);
  };

  // tikupanga course ya neww matching { title, courseCode, description }
  async function handleCreateCourse(e) {
    e.preventDefault();
    if (!title.trim() || !courseCode.trim()) {
      alert('Please enter both Course Title and Course Code.');
      return;
    }

    setAdding(true);
    try {
      const response = await apiReq('/merlitech/createCourse', {
        method: 'POST',
        headers: getAuthHedaz(),
        body: JSON.stringify({
          title: title.trim(),
          courseCode: courseCode.trim(),
          description: description.trim(),
        }),
      });

      if (response.success) {
        await fetchCourses();
        setShowModal(false);
      } else {
        alert(response.err || response.data?.message || 'Failed to add course.');
      }
    } finally {
      setAdding(false);
    }
  }

  // Delete course inayake 
  async function deleteCourse(courseId) {
   

    setDeletingId(courseId);
    try {
      const response = await apiReq('/merlitech/deleteCourse', {
        method: 'DELETE',
        headers: getAuthHedaz(),
        body:JSON.stringify({
          id:courseId
        })
      });

      if (response.success) {
        const updated = courses.filter((c) => (c._id || c.id) !== courseId);
        setCourses(updated);
        setCash('admin_courses', updated);
      } 
    } finally {
      setDeletingId(null);
    }
  }
// 1. Add these state variables at the top of your Courses component
const [selectedCourse, setSelectedCourse] = useState(null);
const [students, setStudents] = useState([]);
const [loadingStudents, setLoadingStudents] = useState(false);

// 2. Add this function to run when the Students button is clicked
async function handleViewStudents(course) {
  const courseId = course._id || course.id;
    

  // 1. Store the full 'course' object so selectedCourse.name works in the modal header
  setSelectedCourse(course);
  setStudents([]);
  setLoadingStudents(true);

  try {
    const response = await apiReq(`/merlitech/enrolledCourses/${courseId}`, {
      method: 'GET',
      headers: getAuthHedaz(),
    });

    if (response.success) {
      // 2. Check both 'studentsF' and 'students' so it works regardless of backend key name
      const list =
        response.data?.studentsF||
        response.data?.students ||
        (Array.isArray(response.data) ? response.data : []);
        
      setStudents(list);
    } else {
      console.error(response.err || response.data?.error || 'Failed to load students.');
    }
  } finally {
    setLoadingStudents(false);
  }
}

function closeStudentsDialog() {
  setSelectedCourse(null);
  setStudents([]);
}

function closeStudentsDialog() {
  setSelectedCourse(null);
  setStudents([]);
}

  return (
    <div>
      <div className={styles.cardHeader}>
        <h3>
          Courses{' '}
          {loading && <span style={{ fontSize: '0.8rem', color: '#667085' }}>(Syncing...)</span>}
        </h3>
        <button className={styles.btnPrimary} onClick={openAddDialog}>
          + Add Course
        </button>
      </div>

      {/* Add Course Modal Dialog */}
      {showModal && (
        <div className={styles.modalBackdrop} onClick={closeAddDialog}>
          <div className={styles.modalBox} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h4>Add New Course</h4>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={closeAddDialog}
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className={styles.modalForm}>
              <div className={styles.formGroup}>
                <label>Course Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Frontend Architecture"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Course Code *</label>
                <input
                  type="text"
                  placeholder="e.g. CS101"
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value)}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Description</label>
                <textarea
                  rows="3"
                  placeholder="Brief summary of what students will learn..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.btnSecondary}
                  onClick={closeAddDialog}
                  disabled={adding}
                >
                  Cancel
                </button>
                <button type="submit" className={styles.btnPrimary} disabled={adding}>
                  {adding ? 'Saving...' : 'Save Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Courses Table */}
      <div className={styles.tableScroll}>
        <table className={styles.cleanTable}>
          <thead>
            <tr>
              <th>COURSE</th>
              <th>CODE</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {courses.length === 0 && !loading ? (
              <tr>
                <td colSpan="3" style={{ color: '#667085', textAlign: 'center', padding: '1.5rem' }}>
                  No courses found. Click "+ Add Course" to create one.
                </td>
              </tr>
            ) : (
              courses.map((course) => {
                const courseId = course._id || course.id;
                const isDeleting = deletingId === courseId;
                
                return (
                  <tr key={courseId}>
                    <td>
                      <div className={styles.primaryText}>{course.title || course.name}</div>
                      {course.description && (
                        <div className={styles.subText}>{course.description}</div>
                      )}
                    </td>
                    <td>
                      <span className={styles.codeBadge}>{course.courseCode || '—'}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <button
                          type="button"
                          className={styles.btnSecondary}
                          onClick={() => handleViewStudents(course)}
                        >
                          Students ({course.enrollment ?? 0})
                        </button>

                        <button
                          type="button"
                          className={styles.btnDelete}
                          onClick={() => deleteCourse(courseId)}
                          disabled={isDeleting}
                        >
                          {isDeleting ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );

              })
            )}
          </tbody>
        </table>
      </div>
      {/* Students Modal */}
{selectedCourse && (
  <div
    className={styles.modalBackdrop}
    onClick={closeStudentsDialog}
  >
    <div
      className={styles.modalBox}
      onClick={(e) => e.stopPropagation()}
      style={{
        maxWidth: '800px',
        width: '90%',
      }}
    >
      <div className={styles.modalHeader}>
        <h4>
          Students - {selectedCourse.title || selectedCourse.name}
        </h4>

        <button
          type="button"
          className={styles.closeBtn}
          onClick={closeStudentsDialog}
        >
          ✕
        </button>
      </div>

      <div
        style={{
          maxHeight: '450px',
          overflowY: 'auto',
          padding: '1rem',
        }}
      >
        {loadingStudents ? (
          <p>Loading students...</p>
        ) : students.length === 0 ? (
          <p>No students enrolled in this course.</p>
        ) : (
          <table className={styles.cleanTable}>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
              </tr>
            </thead>

            <tbody>
 {students.map((student, index) => (
    <tr key={student._id || index}>
      <td>{index + 1}</td>
      <td>{student.name}</td>
      <td>{student.email}</td>
    </tr>
  ))}
</tbody>
          </table>
        )}
      </div>
    </div>
  </div>
)}
    </div>
  );
}
