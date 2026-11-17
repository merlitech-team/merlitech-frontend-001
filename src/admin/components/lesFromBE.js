import { getCash, setCash } from '../cashe';
import { apiReq } from '../toBackend/api';

function getAuthHeaders() {
  const user = getCash('user');
  const headers = { 'Content-Type': 'application/json' };
  if (user?.token) {
    headers['Authorization'] = `Bearer ${user.token}`;
  }
  return headers;
}

export async function fetchLessons(forceRefresh = false) {
  if (!forceRefresh) {
    const cached = getCash('lessons');
    if (Array.isArray(cached) && cached.length > 0) {
      return { success: true, data: cached, fromCache: true };
    }
  }

  const res = await apiReq('/merlitech/getLessons', {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  if (res.success) {
    const list = Array.isArray(res.data) ? res.data : res.data.lessons || [];
    setCash('lessons', list);
    return { success: true, data: list };
  }

  return res;
}

export async function fetchCourses() {
  const cached = getCash('courses');
  
  if (Array.isArray(cached) && cached.length > 0) {
    return { success: true, data: cached };
  }

  const res = await apiReq('/merlitech/courses', {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  if (res.success) {
    const list = Array.isArray(res.data) ? res.data : res.data.courses || [];
    setCash('courses', list);
    return { success: true, data: list };
  }

  return res;
}

export async function fetchGroups() {
  const res = await apiReq('/merlitech/getGroups', {
    method: 'GET',
    headers: getAuthHeaders(),
  });



  if (res.success) {
    const list = Array.isArray(res.data)
      ? res.data
      : res.data.list || [];

    return {
      success: true,
      data: list,
    };
  }

  return res;
}

export async function fetchStudents() {
  const res = await apiReq('/merlitech/allSt', {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  if (res.success) {
    const list = Array.isArray(res.data)
      ? res.data
      : res.data.users || res.data.students || [];
    return { success: true, data: list };
  }

  return res;
}

export async function createLessonReq(formData) {
  let attenders = [];

  if (formData.targetType === 'students') {
    attenders = formData.students;
  } else if (formData.targetType === 'group' && formData.groupId) {

    const membersRes = await apiReq('/merlitech/getGroupMembers', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ groupId: formData.groupId, id: formData.groupId }),
    });

    if (membersRes.success) {
      const members = Array.isArray(membersRes.data)
        ? membersRes.data
        : membersRes.data.members || membersRes.data.students || [];
      attenders = members.map(m => (typeof m === 'object' ? m._id || m.id : m));
    }
  }

  const payload = {
      title: formData.title,
      course: formData.courseId,
      startTime: new Date(formData.startTime).toISOString(),
      location: formData.location,
      meetlink:
        formData.location === 'online'
          ? formData.meetlink.trim()
          : undefined,

      status: formData.status || 'scheduled',

      targetType: formData.targetType,
      groupId: formData.groupId,

      attenders,
  };

  const res = await apiReq('/merlitech/createLesson', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  if (res.success) {
    const newLesson = res.data.lesson || res.data;
    const cached = getCash('lessons', []);
    setCash('lessons', [...cached, newLesson]);
  }

  return res;
}

export async function deleteLessonReq(lessonId) {
  const res = await apiReq(`/merlitech/deleteLesson/${lessonId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  if (res.success) {
    const cached = getCash('lessons', []);
    setCash(
      'lessons',
      cached.filter(l => (l._id || l.id) !== lessonId)
    );
  }

  return res;
}
