import React, { useState, useEffect } from 'react';
import styles from './Tasks.module.css';

import {
  fetchTasks,
  fetchCourses,
  fetchGroups,
  fetchStudents,
  createTaskReq,
  deleteTaskReq,
} from './tasksFromBE';

export default function Tasks({ onCountChange }) {
  const [tasks, setTasks] = useState([]);

  const [courses, setCourses] = useState([]);
  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);

  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [loadingTargets, setLoadingTargets] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [showModal, setShowModal] = useState(false);

  const [taskName, setTaskName] = useState('');
  const [description, setDescription] = useState('');
  const [link, setLink] = useState('');
  const [dueDate, setDueDate] = useState('');

  const [targetType, setTargetType] = useState('course');

  const [courseId, setCourseId] = useState('');
  const [groupId, setGroupId] = useState('');
  const [selectedStudents, setSelectedStudents] =
    useState([]);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    onCountChange?.(tasks.length);
  }, [tasks]);

  async function loadData() {
  setLoading(true);

  try {
    const tasksRes = await fetchTasks(true);
    const coursesRes = await fetchCourses();

    console.log('TASKS RESPONSE', tasksRes);
    console.log('COURSES RESPONSE', coursesRes);

    if (tasksRes.success) {
      const taskData = Array.isArray(tasksRes.data)
        ? tasksRes.data
        : tasksRes.data?.tasks ||
          tasksRes.tasks ||
          [];

      setTasks(taskData);
    }

    if (coursesRes.success) {
      const courseData = Array.isArray(coursesRes.data)
        ? coursesRes.data
        : coursesRes.data?.courses ||
          coursesRes.courses ||
          [];

      setCourses(courseData);
    }
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
}
  function openAddDialog() {
    setTaskName('');
    setDescription('');
    setLink('');
    setDueDate('');

    setTargetType('course');
    setCourseId('');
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

      setGroupId('');
      setSelectedStudents([]);

      if (type === 'group' && groups.length === 0) {
        setLoadingTargets(true);

        try {
          const response = await fetchGroups();

          console.log('GROUPS RESPONSE', response);

          if (response.success) {
            const groupData = Array.isArray(response.data?.list) ? response.data.list : [];
            console.log('GROUP DATA', groupData);
            setGroups(groupData);
          }
        } catch (err) {
          console.error(err);
        } finally {
          setLoadingTargets(false);
        }
      }

      if (type === 'students' && students.length === 0) {
            setLoadingTargets(true);

            try {
              const response =
                await fetchStudents();

              console.log(
                'STUDENTS RESPONSE',
                response
              );

              if (response.success) {
                const studentData = Array.isArray(
                  response.data
                )
                  ? response.data : response.data?.students ||
                    response.data?.users ||
                    response.users ||
                    [];
                setStudents(studentData);
              }
            } catch (err) {
              console.error(err);
            } finally {
              setLoadingTargets(false);
            }
          }
}

  function toggleStudent(studentId) {
    setSelectedStudents(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  }

  async function handleCreateTask(e) {
    e.preventDefault();

    if (!taskName.trim()) {
      return;
    }

    if (!courseId) {
      alert('Please select a course');
      return;
    }

    setAdding(true);

    try {
      const response = await createTaskReq({
        name: taskName.trim(),
        description,
        link,
        dueDate,
        targetType,
        courseId,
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
            'Failed to create task'
        );
      }
    } finally {
      setAdding(false);
    }
  }

  async function handleDeleteTask(taskId) {
    setDeletingId(taskId);

    try {
      const response =
        await deleteTaskReq(taskId);

      if (response.success) {
        setTasks(prev =>
          prev.filter(
            task =>
              (task._id || task.id) !==
              taskId
          )
        );
      }
    } finally {
      setDeletingId(null);
    }
  }

 function getTargetLabel(task) {
  if (task.targetType === 'group') {
    const group = Array.isArray(groups)
      ? groups.find(
          g =>
            String(g._id || g.id) ===
            String(task.groupId)
        )
      : null;

    return group?.name || 'Group';
  }

  if (task.targetType === 'students') {
    return `${
      task.attenders?.length || 0
    } Students`;
  }

  const course = Array.isArray(courses)
    ? courses.find(
        c =>
          String(c._id || c.id) ===
          String(task.course)
      )
    : null;

  return (
    course?.title ||
    course?.name ||
    'Entire Course'
  );
}

 return (
  <div>
    <div className={styles.cardHeader}>
      <h3>
        Tasks{' '}
        {loading && (
          <span className={styles.syncText}>
            (Syncing...)
          </span>
        )}
      </h3>

      <button
        className={styles.btnPrimary}
        onClick={openAddDialog}
      >
        + Add Task
      </button>
    </div>

    {showModal && (
      <div
        className={styles.modalBackdrop}
        onClick={closeAddDialog}
      >
        <div
          className={styles.modalBox}
          onClick={(e) =>
            e.stopPropagation()
          }
        >
          <div className={styles.modalHeader}>
            <h4>Create Task</h4>

            <button
              type="button"
              className={styles.closeBtn}
              onClick={closeAddDialog}
            >
              ✕
            </button>
          </div>

          <form
            onSubmit={handleCreateTask}
            className={styles.modalForm}
          >
            <div className={styles.formGroup}>
              <label>Task Name</label>

              <input
                value={taskName}
                onChange={(e) =>
                  setTaskName(
                    e.target.value
                  )
                }
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>Description</label>

              <textarea
                rows="4"
                value={description}
                onChange={(e) =>
                  setDescription(
                    e.target.value
                  )
                }
                placeholder="Task description"
              />
            </div>

            <div className={styles.formGroup}>
              <label>Due Date</label>

              <input
                type="date"
                value={dueDate}
                onChange={(e) =>
                  setDueDate(
                    e.target.value
                  )
                }
              />
            </div>

            <div className={styles.formGroup}>
              <label>PDF Link</label>

              <input
                type="url"
                value={link}
                onChange={(e) =>
                  setLink(
                    e.target.value
                  )
                }
                placeholder="https://..."
              />
            </div>

            <div className={styles.formGroup}>
              <label>Course</label>

              <select
                value={courseId}
                onChange={(e) =>
                  setCourseId(
                    e.target.value
                  )
                }
                required
              >
                <option value="">
                  Select Course
                </option>

                {Array.isArray(courses) &&
                  courses.map(course => (
                    <option
                      key={
                        course._id ||
                        course.id
                      }
                      value={
                        course._id ||
                        course.id
                      }
                    >
                      {course.title ||
                        course.name}
                    </option>
                  ))}
              </select>
            </div>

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
              <div
                className={styles.formGroup}
              >
                <label>Group</label>

                {loadingTargets ? (
                  <p>
                    Loading groups...
                  </p>
                ) : (
                  <select
                    value={groupId}
                    onChange={(e) =>
                      setGroupId(
                        e.target.value
                      )
                    }
                  >
                    <option value="">
                      Select Group
                    </option>

                    {Array.isArray(
                      groups
                    ) &&
                      groups.map(group => (
                        <option
                          key={
                            group._id ||
                            group.id
                          }
                          value={
                            group._id ||
                            group.id
                          }
                        >
                          {group.name}
                        </option>
                      ))}
                  </select>
                )}
              </div>
            )}

            {targetType === 'students' && (
              <div
                className={styles.formGroup}
              >
                <label>
                  Select Students
                </label>

                {loadingTargets ? (
                  <p>
                    Loading students...
                  </p>
                ) : (
                  <div
                    className={
                      styles.studentList
                    }
                  >
                    {Array.isArray(
                      students
                    ) &&
                      students.map(
                        student => {
                          const studentId =
                            student._id ||
                            student.id;

                          return (
                            <label
                              key={
                                studentId
                              }
                              className={
                                styles.studentItem
                              }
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
                                {
                                  student.name
                                }
                              </span>
                            </label>
                          );
                        }
                      )}
                  </div>
                )}
              </div>
            )}

            <div
              className={
                styles.modalActions
              }
            >
              <button
                type="button"
                className={
                  styles.btnSecondary
                }
                onClick={closeAddDialog}
              >
                Cancel
              </button>

              <button
                type="submit"
                className={
                  styles.btnPrimary
                }
                disabled={adding}
              >
                {adding
                  ? 'Saving...'
                  : 'Save Task'}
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
            <th>TASK NAME</th>
            <th>TARGET</th>
            <th>DUE DATE</th>
            <th>PDF</th>
            <th>ACTIONS</th>
          </tr>
        </thead>

        <tbody>
          {Array.isArray(tasks) &&
            tasks.map(task => {
              const taskId =
                task._id || task.id;

              return (
                <tr key={taskId}>
                  <td
                    className={
                      styles.primaryText
                    }
                  >
                    {task.name}
                  </td>

                  <td>
                    {getTargetLabel(task)}
                  </td>

                  <td>
                    {task.dueDate
                      ? new Date(
                          task.dueDate
                        ).toLocaleDateString()
                      : 'No Due Date'}
                  </td>

                  <td>
                    {task.link ? (
                      <a
                        href={task.link}
                        target="_blank"
                        rel="noreferrer"
                        className={
                          styles.pdfLink
                        }
                      >
                        Open PDF
                      </a>
                    ) : (
                      'No File'
                    )}
                  </td>

                  <td>
                    <button
                      className={
                        styles.btnDelete
                      }
                      disabled={
                        deletingId ===
                        taskId
                      }
                      onClick={() =>
                        handleDeleteTask(
                          taskId
                        )
                      }
                    >
                      {deletingId ===
                      taskId
                        ? 'Deleting...'
                        : 'Delete'}
                    </button>
                  </td>
                </tr>
              );
            })}
        </tbody>
      </table>
    </div>
  </div>
);
}