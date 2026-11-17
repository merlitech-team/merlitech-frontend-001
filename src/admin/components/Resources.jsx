import React, { useEffect, useState } from 'react';
import styles from './Resources.module.css';

import {
  fetchResources,
  fetchCourses,
  createResourceReq,
  deleteResourceReq,
} from './resFromBE';

export default function Resources({ onCountChange }) {
  const [resources, setResources] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [link, setLink] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    onCountChange?.(resources.length);
  }, [resources]);

  async function loadData() {
    setLoading(true);

    try {
      const resourcesRes = await fetchResources(true);
      const coursesRes = await fetchCourses();

      if (resourcesRes.success) {
        setResources(resourcesRes.data);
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
    setLink('');
    setCourseId('');
    setShowModal(true);
  }

  function closeAddDialog() {
    if (!adding) {
      setShowModal(false);
    }
  }

  async function handleCreateResource(e) {
    e.preventDefault();
    setAdding(true);

    try {
      const response = await createResourceReq({
        title,
        courseId,
        link,
      });

      if (response.success) {
        await loadData();
        setShowModal(false);
      }
    } finally {
      setAdding(false);
    }
  }

  async function handleDelete(id) {
    setDeletingId(id);

    try {
      const response = await deleteResourceReq(id);

      if (response.success) {
        setResources(prev =>
          prev.filter(
            resource => (resource._id || resource.id) !== id
          )
        );
      }
    } finally {
      setDeletingId(null);
    }
  }

  function getCourseName(courseId) {
    const course = courses.find(
      c => String(c._id || c.id) === String(courseId)
    );

    return course?.title || course?.name || 'Unknown Course';
  }

  return (
    <div>
      <div className={styles.cardHeader}>
        <h3>
          Resources{' '}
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
          + Add Resource
        </button>
      </div>

      <div className={styles.tableScroll}>
        <table className={styles.cleanTable}>
          <thead>
            <tr>
              <th>TITLE</th>
              <th>COURSE</th>
              <th>LINK</th>
              <th>ACTIONS</th>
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
                        Open Resource
                      </a>
                    </td>

                    <td>
                      <button
                        className={styles.btnDelete}
                        onClick={() => handleDelete(id)}
                        disabled={deletingId === id}
                      >
                        {deletingId === id ? 'Deleting...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="4" className={styles.emptyState}>
                  No resources found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div
          className={styles.modalBackdrop}
          onClick={closeAddDialog}
        >
          <div
            className={styles.modalBox}
            onClick={e => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <h4>Add New Resource</h4>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={closeAddDialog}
                disabled={adding}
              >
                ✕
              </button>
            </div>

            <form
              className={styles.modalForm}
              onSubmit={handleCreateResource}
            >
              <div className={styles.formGroup}>
                <label>Resource Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g., Week 1 Lecture Notes"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Course</label>
                <select
                  required
                  value={courseId}
                  onChange={e => setCourseId(e.target.value)}
                >
                  <option value="">-- Select Course --</option>
                  {courses.map(c => (
                    <option
                      key={c._id || c.id}
                      value={c._id || c.id}
                    >
                      {c.title || c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>Resource Link</label>
                <input
                  type="url"
                  required
                  value={link}
                  onChange={e => setLink(e.target.value)}
                  placeholder="https://..."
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
                <button
                  type="submit"
                  className={styles.btnPrimary}
                  disabled={adding}
                >
                  {adding ? 'Saving...' : 'Save Resource'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
