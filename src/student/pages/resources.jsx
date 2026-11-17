import React, { useEffect, useState } from "react";
import styles from "./resource.module.css";

import {
  fetchStudentResources,
  fetchCourses,
} from "../toBackE/resFromBE";

export default function Resources() {
  const [resources, setResources] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);

    try {
      const resourcesRes = await fetchStudentResources(true);
      const coursesRes = await fetchCourses();

      if (resourcesRes.success) {
        setResources(resourcesRes.data);
      }

      if (coursesRes.success) {
        setCourses(coursesRes.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  function getCourseName(courseId) {
    const course = courses.find(
      c => String(c._id || c.id) === String(courseId)
    );

    return course?.title || course?.name || "Unknown Course";
  }

  return (
    <div>
      <div className={styles.cardHeader}>
        <h3>
          Learning Resources
          {loading && (
            <span className={styles.syncText}>
              {" "}
              (Loading...)
            </span>
          )}
        </h3>
      </div>

      <div className={styles.tableScroll}>
        <table className={styles.cleanTable}>
          <thead>
            <tr>
              <th>RESOURCE</th>
              <th>COURSE</th>
              <th>DOWNLOAD</th>
            </tr>
          </thead>

          <tbody>
            {resources.length > 0 ? (
              resources.map(resource => {
                const id = resource._id || resource.id;

                return (
                  <tr key={id}>
                    <td className={styles.primaryText}>
                      {resource.title}
                    </td>

                    <td>
                      {getCourseName(resource.course)}
                    </td>

                    <td>
                      <a
                        href={resource.link}
                        target="_blank"
                        rel="noreferrer"
                        className={styles.resourceLink}
                      >
                        Download
                      </a>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="3" className={styles.emptyState}>
                  No resources found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
