import React, { useState, useEffect } from 'react';
import styles from './Lessons.module.css';

import {
  fetchLessons,
  fetchCourses,
  fetchGroups,
  fetchStudents,
  createLessonReq,
  deleteLessonReq,
} from './lesFromBE';

export default function Lessons({ onCountChange }) {
  const [lessons, setLessons] = useState([]);
  const [courses, setCourses] = useState([]);

  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);

  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [loadingTargets, setLoadingTargets] = useState(false);

  const [showModal, setShowModal] = useState(false);

  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [startTime, setStartTime] = useState('');
  const [location, setLocation] = useState('campus');
  const [meetlink, setMeetlink] = useState('');

  const [targetType, setTargetType] = useState('course');
  const [groupId, setGroupId] = useState('');
  const [selectedStudents, setSelectedStudents] = useState([]);

  useEffect(() => {
    onCountChange?.(lessons.length);
  }, [lessons]);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);

    try {
      const lessonsRes = await fetchLessons(true);
      const coursesRes = await fetchCourses();

      if (lessonsRes.success) {
        setLessons(lessonsRes.data);
      }

      if (coursesRes.success) {
        setCourses(coursesRes.data);
      }
    } finally {
      setLoading(false);
    }
  }

  function openAddDialog() {
    setTitle('');
    setCourseId('');
    setStartTime('');
    setLocation('campus');
    setMeetlink('');

    setTargetType('course');
    setGroupId('');
    setSelectedStudents([]);

    setShowModal(true);
  }

  function closeAddDialog() {
    if (!adding) {
      setShowModal(false);
    }
  }

  async function handleTargetTypeChange(type) {
    setTargetType(type);
    console.log(type)
    setGroupId('');
    setSelectedStudents([]);

    if (type === 'group' && groups.length === 0) {
      setLoadingTargets(true);

      try {
        const response = await fetchGroups();

        if (response.success) {
          setGroups(response.data);
        }
         console.log(response.data)
      } finally {
        setLoadingTargets(false);
      }
    }

    if (type === 'students' && students.length === 0) {
      setLoadingTargets(true);

      try {
        const response = await fetchStudents();

        if (response.success) {
          setStudents(response.data);
        }
      } finally {
        setLoadingTargets(false);
      }
    }
  }

  function toggleStudent(studentId) {
    setSelectedStudents((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  }

  async function handleCreateLesson(e) {
    e.preventDefault();

    setAdding(true);

    try {
      const response = await createLessonReq({
        title,
        courseId,
        startTime,
        location,
        meetlink,
        targetType,
        groupId,
        students: selectedStudents,
      });

      if (response.success) {
        await loadData();
        setShowModal(false);
      } else {
        alert(
          response.err ||
          response.data?.message ||
          'Failed to create lesson'
        );
      }
    } finally {
      setAdding(false);
    }
  }

  async function handleDeleteLesson(id) {
    setDeletingId(id);

    try {
      const response = await deleteLessonReq(id);

      if (response.success) {
        setLessons((prev) =>
          prev.filter(
            (lesson) => (lesson._id || lesson.id) !== id
          )
        );
      }
    } finally {
      setDeletingId(null);
    }
  }

  function getCourseName(courseId) {
    const course = courses.find(
      (c) => String(c._id || c.id) === String(courseId)
    );

    return course?.title || course?.name || 'Unknown Course';
  }

function getTargetLabel(lesson) {
  if (lesson.targetType === 'group') {
    const group = groups.find(
      g => String(g._id) === String(lesson.groupId)
    );

    return group?.name || 'Group';
  }

  if (lesson.targetType === 'students') {
    return `${lesson.attenders?.length || 0} Students`;
  }

  return 'Entire Course';
}

  return (
    <div>
      <div className={styles.cardHeader}>
        <h3>
          Lessons{' '}
          {loading && (
            <span
              style={{
                fontSize: '0.8rem',
                color: '#667085',
              }}
            >
              (Syncing...)
            </span>
          )}
        </h3>

        <button
          className={styles.btnPrimary}
          onClick={openAddDialog}
        >
          + Add Lesson
        </button>
      </div>

      {showModal && (
        <div
          className={styles.modalBackdrop}
          onClick={closeAddDialog}
        >
          <div
            className={styles.modalBox}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <h4>Create Lesson</h4>

              <button
                type="button"
                className={styles.closeBtn}
                onClick={closeAddDialog}
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleCreateLesson}
              className={styles.modalForm}
            >
              <div className={styles.formGroup}>
                <label>Lesson Title</label>

                <input
                  value={title}
                  onChange={(e) =>
                    setTitle(e.target.value)
                  }
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Course</label>

                <select
                  value={courseId}
                  onChange={(e) =>
                    setCourseId(e.target.value)
                  }
                  required
                >
                  <option value="">
                    Select Course
                  </option>

                  {courses.map((course) => (
                    <option
                      key={course._id || course.id}
                      value={course._id || course.id}
                    >
                      {course.title || course.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>Start Time</label>

                <input
                  type="datetime-local"
                  value={startTime}
                  onChange={(e) =>
                    setStartTime(e.target.value)
                  }
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Location</label>

                <select
                  value={location}
                  onChange={(e) =>
                    setLocation(e.target.value)
                  }
                >
                  <option value="campus">
                    Campus
                  </option>

                  <option value="jb-place">
                    JB-Place
                  </option>

                  <option value="online">
                    Online
                  </option>
                </select>
              </div>

              {location === 'online' && (
                <div className={styles.formGroup}>
                  <label>Meeting Link</label>

                  <input
                    type="url"
                    value={meetlink}
                    onChange={(e) =>
                      setMeetlink(e.target.value)
                    }
                    placeholder="https://..."
                  />
                </div>
              )}

              <div className={styles.formGroup}>
                <label>Assign To</label>

                <select
                  value={targetType}
                  onChange={(e) =>
                    handleTargetTypeChange(
                      e.target.value
                    )
                  }
                >
                  <option value="course">
                    Entire Course
                  </option>

                  <option value="group">
                    Group
                  </option>

                  <option value="students">
                    Specific Students
                  </option>
                </select>
              </div>

              {targetType === 'group' && (
                <div className={styles.formGroup}>
                  <label>Select Group</label>

                  {loadingTargets ? (
                    <p>Loading groups...</p>
                  ) : (
                    <select
                      value={groupId}
                      onChange={(e) =>
                        setGroupId(e.target.value)
                      }
                    >
                      <option value="">
                        Select Group
                      </option>

                      {groups.map((group) => (
                        <option
                          key={group._id || group.id}
                          value={group._id || group.id}
                        >
                          {group.name ||
                            group.title}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              {targetType === 'students' && (
                <div className={styles.formGroup}>
                  <label>
                    Select Students
                  </label>

                  {loadingTargets ? (
                    <p>Loading students...</p>
                  ) : (
                    <div
                      style={{
                        border:
                          '1px solid #e4e7ec',
                        borderRadius: '8px',
                        padding: '10px',
                        maxHeight: '220px',
                        overflowY: 'auto',
                      }}
                    >
                      {students.map((student) => {
                        const studentId =
                          student._id ||
                          student.id;

                        return (
                          <label
                            key={studentId}
                            style={{
                              display:
                                'flex',
                              alignItems:
                                'center',
                              gap: '10px',
                              marginBottom:
                                '8px',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={selectedStudents.includes(
                                studentId
                              )}
                              onChange={() =>
                                toggleStudent(
                                  studentId
                                )
                              }
                            />

                            <span>
                              {student.name}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.btnSecondary}
                  onClick={closeAddDialog}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={styles.btnPrimary}
                  disabled={adding}
                >
                  {adding
                    ? 'Saving...'
                    : 'Save Lesson'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className={styles.tableScroll}>
        <table className={styles.cleanTable}>
          <thead>
            <tr>
              <th>LESSON</th>
              <th>COURSE</th>
              <th>START TIME</th>
              <th>LOCATION</th>
              <th>TARGET</th>
              <th>ACTIONS</th>
            </tr>
          </thead>

          <tbody>
            {lessons.length === 0 &&
            !loading ? (
              <tr>
                <td
                  colSpan="6"
                  style={{
                    textAlign: 'center',
                    padding: '1rem',
                  }}
                >
                  No lessons found.
                </td>
              </tr>
            ) : (
              lessons.map((lesson) => {
                const lessonId =
                  lesson._id || lesson.id;

                return (
                  <tr key={lessonId}>
                    <td>{lesson.title}</td>

                    <td>
                      {getCourseName(
                        lesson.course
                      )}
                    </td>

                    <td>
                      {new Date(
                        lesson.startTime
                      ).toLocaleString()}
                    </td>

                    <td>
                      {lesson.location ===
                        'online' &&
                      lesson.meetlink ? (
                        <a
                          href={
                            lesson.meetlink
                          }
                          target="_blank"
                          rel="noreferrer"
                        >
                          Join Meeting
                        </a>
                      ) : (
                        lesson.location
                      )}
                    </td>

                    <td>
                      {getTargetLabel(
                        lesson
                      )}
                    </td>

                    <td>
                      <button
                        className={
                          styles.btnDelete
                        }
                        disabled={
                          deletingId ===
                          lessonId
                        }
                        onClick={() =>
                          handleDeleteLesson(
                            lessonId
                          )
                        }
                      >
                        {deletingId ===
                        lessonId
                          ? 'Deleting...'
                          : 'Delete'}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}