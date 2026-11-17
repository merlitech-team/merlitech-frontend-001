
import  { useState, useEffect } from 'react';
import styles from './Groups.module.css';
import { getCash, setCash } from '../cashe';
import { apiReq } from '../toBackend/api';

export default function Groups({ onCountChange }) {
  // 1. Load cached groups first so the UI renders instantly
  const [groups, setGroups] = useState(() => getCash('admin_groups', []));
  const [courses, setCourses] = useState(() => getCash('admin_courses', []));
  const [students, setStudents] = useState(() => getCash('admin_students', []));

  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Create Group Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedAttenders, setSelectedAttenders] = useState([]);

  // View Members Modal State
  const [viewingGroup, setViewingGroup] = useState(null);
  const [memberList, setMemberList] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);

  const getAuthHedaz = () => {
    const token =
      getCash('token', '') ||
      getCash('user', {})?.token ||
      '';

    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  };

  // Update parent badge count whenever groups change
  useEffect(() => {
    onCountChange?.(groups.length);
  }, [groups]);

  // 2. Fetch all groups (matches your getGroups controller returning { uthenga, list })
  async function fetchGroups() {
    setLoading(true);
    try {
      const response = await apiReq('/merlitech/getGroups', {
        method: 'GET',
        headers: getAuthHedaz(),
      });

      if (response.success) {
        // Your controller returns { uthenga: "...", list: [...] }
        const list = response.data?.list || (Array.isArray(response.data) ? response.data : []);
        setGroups(list);
        setCash('admin_groups', list);
      } else {
        console.error('Failed to load groups:', response.err || response.data?.uthenga);
      }
    } finally {
      setLoading(false);
    }
  }

  // Fetch courses and students so the admin can pick them when creating a group
  async function fetchDropdownData() {

    const courseRes= apiReq('/merlitech/courses', { method: 'GET', headers: getAuthHedaz() })
    const studentRes=apiReq('/merlitech/allSt', { method: 'GET', headers: getAuthHedaz() })
    

    if (courseRes.success) {
      const cList = Array.isArray(courseRes.data) ? courseRes.data : courseRes.data?.courses || [];
      setCourses(cList);
      setCash('admin_courses', cList);
    }
    if (studentRes.success) {
      const sList = Array.isArray(studentRes.data) ? studentRes.data : studentRes.data?.students || [];
      setStudents(sList);
      setCash('admin_students', sList);
    }
  }

  useEffect(() => {
    fetchGroups();
    fetchDropdownData();
  }, []);

  // Toggle student selection checkbox when creating a group
  const toggleAttenderSelection = (studentId) => {
    setSelectedAttenders((prev) =>
      prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId]
    );
  };

  // 3. Create Group (matches createGroup expecting { name, course, attenders })
  async function handleCreateGroup(e) {
    e.preventDefault();
    if (!groupName.trim() || !selectedCourseId) {
      alert('Please enter a group name and select a course.');
      return;
    }

    setAdding(true);
    try {
      const response = await apiReq('/merlitech/createGroup', {
        method: 'POST',
        headers: getAuthHedaz(),
        body: JSON.stringify({
          name: groupName.trim(),
          course: selectedCourseId,
          attenders: selectedAttenders, // Array of user ObjectIds
        }),
      });

      if (response.success) {
        await fetchGroups();
        setShowCreateModal(false);
        setGroupName('');
        setSelectedCourseId('');
        setSelectedAttenders([]);
      } else {
        alert(response.data?.uthenga || response.err || 'Failed to create group.');
      }
    } finally {
      setAdding(false);
    }
  }

  // 4. View Group Members (matches groupMembers expecting { id } in req.body)
  async function handleViewMembers(group) {
    const groupId = group._id || group.id;
    setViewingGroup(group);
    setMemberList([]);
    setLoadingMembers(true);

    try {
      // Sent as POST because your groupMembers controller reads req.body.id
      const response = await apiReq('/merlitech/getGroupMembers', {
        method: 'POST',
        headers: getAuthHedaz(),
        body: JSON.stringify({ id: groupId }),
      });

      if (response.success) {
        setMemberList(response.data?.attenders || []);
      } else {
        alert(response.data?.uthenga || 'Could not load members.');
      }
    } finally {
      setLoadingMembers(false);
    }
  }

  // 5. Delete Group (matches deleteGroup expecting { id } in req.body)
  async function handleDeleteGroup(groupId) {
   
    setDeletingId(groupId);

    try {
      const response = await apiReq('/merlitech/deleteGroup', {
        method: 'DELETE',
        headers: getAuthHedaz(),
        body: JSON.stringify({ id: groupId }),
      });

      if (response.success) {
        const updated = groups.filter((g) => (g._id || g.id) !== groupId);
        setGroups(updated);
        setCash('admin_groups', updated);
      } else {
        alert(response.data?.uthenga || 'Failed to delete group.');
      }
    } finally {
      setDeletingId(null);
    }
  }
   async function handleDeleteMember(memberId) {
   
    setDeletingId(memberId);

    try {
      const response = await apiReq('/merlitech/deleteMember', {
        method: 'DELETE',
        headers: getAuthHedaz(),
        body: JSON.stringify({ id: groupId }),
      });

      if (response.success) {
        const updated = groups.filter((g) => (g._id || g.id) !== groupId);
        setGroups(updated);
        setCash('admin_groups', updated);
      } else {
        alert(response.data?.uthenga || 'Failed to delete group.');
      }
    } finally {
      setDeletingId(null);
    }
  }
  return (
    <div>
      <div className={styles.cardHeader}>
        <h3>Groups</h3>
        <button className={styles.btnPrimary} onClick={() => setShowCreateModal(true)}>
          + Add Group
        </button>
      </div>

      <div className={styles.tableScroll}>
        {loading && groups.length === 0 ? (
          <p style={{ padding: '1rem' }}>Loading groups...</p>
        ) : (
          <table className={styles.cleanTable}>
            <thead>
              <tr>
                <th>GROUP NAME</th>
                <th>MEMBERS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => {
                const groupId = group._id || group.id;
                const count = Array.isArray(group.attenders) ? group.attenders.length : 0;

                return (
                  <tr key={groupId}>
                    <td className={styles.primaryText}>{group.name}</td>
                    <td>
                      <span className={styles.pillLight}>{count} members</span>
                    </td>
                    <td>
                      <div className={styles.btnGroup}>
                        <button
                          className={styles.btnAction}
                          onClick={() => handleViewMembers(group)}
                        >
                          View Members
                        </button>
                        <button
                          className={styles.btnDelete}
                          onClick={() => handleDeleteGroup(groupId)}
                          disabled={deletingId === groupId}
                        >
                          {deletingId === groupId ? 'Deleting...' : 'Delete'}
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

      {/* CREATE GROUP MODAL */}
      {showCreateModal && (
        <div className={styles.modalBackdrop}>
          <form className={styles.modalBox} onSubmit={handleCreateGroup}>
            <h4>Create New Group</h4>

            <input
              type="text"
              placeholder="Group Name (e.g. Cohort Alpha)"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
            />

            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
            >
              <option value="">-- Select Course --</option>
              {courses.map((c) => (
                <option key={c._id || c.id} value={c._id || c.id}>
                  {c.name} ({c.courseCode})
                </option>
              ))}
            </select>

            <div style={{ maxHeight: '150px', overflowY: 'auto', margin: '10px 0' }}>
              <p>Select Members:</p>
              {students.map((s) => {
                const sId = s._id || s.id;
                return (
                  <label key={sId} style={{ display: 'block' }}>
                    <input
                      type="checkbox"
                      checked={selectedAttenders.includes(sId)}
                      onChange={() => toggleAttenderSelection(sId)}
                    />{' '}
                    {s.name} ({s.email})
                  </label>
                );
              })}
            </div>

            <div className={styles.btnGroup}>
              <button type="submit" className={styles.btnPrimary} disabled={adding}>
                {adding ? 'Creating...' : 'Save Group'}
              </button>
              <button
                type="button"
                className={styles.btnAction}
                onClick={() => setShowCreateModal(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* VIEW MEMBERS MODAL */}
      {viewingGroup && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modalBox}>
            <h4>Members in {viewingGroup.name}</h4>
                        {loadingMembers ? (
              <p>Loading members...</p>
            ) : memberList.length === 0 ? (
              <p>No members in this group yet.</p>
            ) : (
              <ul>
                {memberList.map((m, index) => (
                  <li key={index}>
                    {m.name} — {m.email}
                  </li>
                ))}
              </ul>
            )}

            <button className={styles.btnAction} onClick={() => setViewingGroup(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}