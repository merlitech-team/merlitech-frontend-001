import React, { useEffect, useState } from 'react';
import styles from './tasks.module.css';

import {
  fetchTasks,
  fetchCourses,
} from '../toBackE/tasksFromBE';

export default function StudentTasks({
  onCountChange,
}) {
  const [tasks, setTasks] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] =
    useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    onCountChange?.(tasks.length);
  }, [tasks]);

  async function loadData() {
    setLoading(true);

    try {
      const tasksRes =
        await fetchTasks(true);

      const coursesRes =
        await fetchCourses();

      if (tasksRes.success) {
        setTasks(tasksRes.data);
      }

      if (coursesRes.success) {
        setCourses(coursesRes.data);
      }
    } finally {
      setLoading(false);
    }
  }

  function getCourseName(courseId) {
    const course = courses.find(
      c =>
        String(c._id || c.id) ===
        String(courseId)
    );

    return (
      course?.title ||
      course?.name ||
      'Unknown Course'
    );
  }

  function getTargetLabel(task) {
    if (
      task.targetType === 'students'
    ) {
      return `${
        task.attenders?.length || 0
      } Students`;
    }

    if (task.targetType === 'group') {
      return 'Group';
    }

    return 'Entire Course';
  }

  return (
    <div className={styles.taskCard}>
      <div className={styles.cardHeader}>
        <h3>
          Tasks{' '}
          {loading && (
            <span
              className={styles.syncText}
            >
              (Syncing...)
            </span>
          )}
        </h3>
      </div>

      <div className={styles.tableScroll}>
        {tasks.length === 0 &&
        !loading ? (
          <div
            className={styles.emptyState}
          >
            No tasks found.
          </div>
        ) : (
          <table
            className={styles.cleanTable}
          >
            <thead>
              <tr>
                <th>TASK</th>
                <th>COURSE</th>
                <th>DUE DATE</th>
                <th>PDF</th>
                <th>TARGET</th>
              </tr>
            </thead>

            <tbody>
              {tasks.map(task => {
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
                      {getCourseName(
                        task.course
                      )}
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
                      <span
                        className={
                          styles.targetBadge
                        }
                      >
                        {getTargetLabel(
                          task
                        )}
                      </span>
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