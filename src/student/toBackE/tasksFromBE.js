import { getCash, setCash } from '../cashe';
import { apiReq } from '../toBackend/api';

function getAuthHeaders() {
  const user = getCash('user');
  const token =
    getCash('token') ||
    user?.token ||
    localStorage.getItem('token');

  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

export async function fetchTasks(
  forceRefresh = false
) {
  if (!forceRefresh) {
    const cached = getCash('tasks');

    if (
      Array.isArray(cached) &&
      cached.length > 0
    ) {
      return {
        success: true,
        data: cached,
      };
    }
  }

  const res = await apiReq(
    '/merlitech/getUserTask',
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  );

  if (res.success) {
    const list = Array.isArray(res.data)
      ? res.data
      : [];

    setCash('tasks', list);

    return {
      success: true,
      data: list,
    };
  }

  return res;
}

/* -----------------------------
   FETCH COURSES
----------------------------- */

export async function fetchCourses() {
  const cached = getCash('courses');

  if (
    Array.isArray(cached) &&
    cached.length > 0
  ) {
    return {
      success: true,
      data: cached,
    };
  }

  const res = await apiReq(
    '/merlitech/courses',
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  );

  if (res.success) {
    const list = Array.isArray(res.data)
      ? res.data
      : res.data?.courses || [];

    setCash('courses', list);

    return {
      success: true,
      data: list,
    };
  }

  return res;
}