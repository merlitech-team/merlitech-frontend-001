import React, { useEffect, useState } from 'react';
import styles from './lesson.module.css';

import {
  fetchLessons,
  fetchCourses,
} from '../toBackE/lesFromBE';

export default function StudentLessons({ onCountChange }) {
  const [lessons, setLessons] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);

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

  function getCourseName(courseId) {
    const course = courses.find(
      c => String(c._id || c.id) === String(courseId)
    );

    return course?.title || course?.name || 'Unknown Course';
  }

  function getTargetLabel(lesson) {
    if (lesson.targetType === 'group') {
      return 'Group Lesson';
    }

    if (lesson.targetType === 'students') {
      return `${lesson.attenders?.length || 0} Students`;
    }

    return 'Entire Course';
  }

  return (
    <div className={styles.lessonCard}>
      <div className={styles.cardHeader}>
        <h3>
          Lessons{' '}
          {loading && (
            <span className={styles.subText}>
              (Syncing...)
            </span>
          )}
        </h3>
      </div>

      <div className={styles.tableScroll}>
        {lessons.length === 0 && !loading ? (
          <div className={styles.emptyState}>
            No lessons found.
          </div>
        ) : (
          <table className={styles.cleanTable}>
            <thead>
              <tr>
                <th>LESSON</th>
                <th>COURSE</th>
                <th>START TIME</th>
                <th>LOCATION</th>
                <th>TARGET</th>
              </tr>
            </thead>

            <tbody>
              {lessons.map((lesson) => {
                const lessonId =
                  lesson._id || lesson.id;

                return (
                  <tr key={lessonId}>
                    <td>
                      <div className={styles.primaryText}>
                        {lesson.title}
                      </div>
                    </td>

                    <td>
                      {getCourseName(
                        lesson.course
                      )}
                    </td>

                    <td>
                      <span className={styles.timeBadge}>
                        {new Date(
                          lesson.startTime
                        ).toLocaleString()}
                      </span>
                    </td>

                    <td>
                      {lesson.location ===
                        'online' &&
                      lesson.meetlink ? (
                        <a
                          href={lesson.meetlink}
                          target="_blank"
                          rel="noreferrer"
                          className={
                            styles.onlineLink
                          }
                        >
                          Join Meeting
                        </a>
                      ) : (
                        lesson.location
                      )}
                    </td>

                    <td>
                      <span
                        className={
                          styles.targetBadge
                        }
                      >
                        {getTargetLabel(
                          lesson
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