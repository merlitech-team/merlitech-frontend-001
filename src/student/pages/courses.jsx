import React, { useEffect, useState } from "react";
import styles from "./courses.module.css";

import { getCash, setCash } from "../cashe";
import { apiReq } from "../toBackend/api";

export default function Courses({ onCountChange }) {
  const [user, setUser] = useState({});
  const [myCourses, setMyCourses] = useState(() =>
    getCash("myCourses", [])
  );

  const [availableCourses, setAvailableCourses] = useState(() =>
    getCash("availableCourses", [])
  );

  const [enrollingCourseId, setEnrollingCourseId] = useState(null);
  const [unenrollingCourseId, setUnenrollingCourseId] = useState(null);

  // Dynamically read the active user's token
  function getToken() {
    const cachedUser = getCash("user", {});
    return getCash("token") || cachedUser?.token || "";
  }

  useEffect(() => {
    setUser(getCash("user", {}));
  }, []);

  useEffect(() => {
    onCountChange?.(myCourses.length);
  }, [myCourses]);

  async function fetchMyCourses() {
    try {
      const response = await apiReq("/merlitech/enrolledCourses", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      const courses = Array.isArray(response.data) ? response.data : [];

      setMyCourses(courses);
      setCash("myCourses", courses);
    } catch (error) {
      console.error("Failed to load enrolled courses:", error);
    }
  }

  async function fetchAvailableCourses() {
    try {
      const response = await apiReq("/merlitech/UnenrolledCourses", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      const courses = Array.isArray(response.data) ? response.data : [];

      setAvailableCourses(courses);
      setCash("availableCourses", courses);
    } catch (error) {
      console.error("Failed to load available courses:", error);
    }
  }

  useEffect(() => {
    fetchMyCourses();
    fetchAvailableCourses();
  }, []);

  async function handleEnroll(courseId) {
    setEnrollingCourseId(courseId);
    try {
      const response = await apiReq("/merlitech/enroll", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          courseId,
        }),
      });

      if (response.success) {
        await fetchMyCourses();
        await fetchAvailableCourses();
      } else {
        alert(
          response.data?.message ||
            response.data?.error ||
            "Enrollment failed."
        );
      }
    } catch (error) {
      console.error("Enrollment error:", error);
    } finally {
      setEnrollingCourseId(null);
    }
  }

  async function handleUnenroll(courseId) {
    setUnenrollingCourseId(courseId);
    try {
      const response = await apiReq("/merlitech/unenroll", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          courseId,
        }),
      });

      if (response.success) {
        await fetchMyCourses();
        await fetchAvailableCourses();
      } else {
        alert(
          response.data?.message ||
            response.data?.error ||
            "Unenrollment failed."
        );
      }
    } catch (error) {
      console.error("Unenrollment error:", error);
    } finally {
      setUnenrollingCourseId(null);
    }
  }

  return (
    <div className={styles.container}>
      {/* HEADER */}
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Courses</h1>

          <p className={styles.subtitle}>
            Welcome {user?.name || "Student"}, continue your learning journey.
          </p>
        </div>

        <span className={styles.topBadge}>{myCourses.length} Enrolled</span>
      </header>

      {/* MY COURSES */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2>My Courses</h2>

          <span className={styles.countBadge}>{myCourses.length}</span>
        </div>

        <div className={styles.myCoursesList}>
          {myCourses.length > 0 ? (
            myCourses.map((course) => {
              const courseId = course._id || course.id;
              const isUnenrolling = unenrollingCourseId === courseId;

              return (
                <div key={courseId} className={styles.myCourseCard}>
                  <div className={styles.myCourseMainRow}>
                    <div className={styles.myCourseDetails}>
                      <div className={styles.titleRow}>
                        <h3>{course.name || course.title}</h3>

                        <button
                          type="button"
                          disabled={isUnenrolling}
                          onClick={() => handleUnenroll(courseId)}
                          className={styles.enrolledTag}
                          style={{
                            cursor: isUnenrolling ? "not-allowed" : "pointer",
                          }}
                        >
                          {isUnenrolling ? "Unenrolling..." : "Unenroll"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className={styles.emptyState}>
              You have not enrolled in any courses yet.
            </div>
          )}
        </div>
      </section>

      {/* AVAILABLE COURSES */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div className={styles.availableTitleRow}>
            <h2>Available Courses</h2>

            <span className={styles.countBadge}>
              {availableCourses.length}
            </span>
          </div>

          <span className={styles.recommendationText}>
            Recommended for you
          </span>
        </div>

        <div className={styles.availableGrid}>
          {availableCourses.length > 0 ? (
            availableCourses.map((course) => {
              const courseId = course._id || course.id;

              const isEnrolled = myCourses.some(
                (myCourse) => (myCourse._id || myCourse.id) === courseId
              );

              const isProcessing = enrollingCourseId === courseId;

              return (
                <div key={courseId} className={styles.availableCard}>
                  <h3>{course.name || course.title}</h3>

                  <p className={styles.courseDesc}>
                    {course.description || "No description available."}
                  </p>

                  <div className={styles.cardFooter}>
                    <button
                      disabled={isEnrolled || isProcessing}
                      onClick={() => handleEnroll(courseId)}
                      className={`${styles.enrollBtn} ${
                        isProcessing ? styles.enrollingState : ""
                      }`}
                    >
                      {isProcessing && <span className={styles.spinner} />}

                      {isEnrolled
                        ? "Enrolled"
                        : isProcessing
                        ? "Enrolling..."
                        : "Enroll →"}
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className={styles.emptyState}>
              No additional courses available.
            </div>
          )}
        </div>
      </section>

      {/* MOTTO */}
      <footer className={styles.studentTipBox}>
        <span className={styles.tipIcon}>💡</span>

        <div>
          <p>Learning takes consistency, patience, and practice.</p>

          <strong>TRUST THE PROCESS</strong>
        </div>
      </footer>
    </div>
  );
}
