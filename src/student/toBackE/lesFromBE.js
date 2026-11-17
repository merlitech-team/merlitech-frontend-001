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



export async function fetchLessons(forceRefresh = false) {
  if (!forceRefresh) {
    const cached = getCash('studentLessons');

    if (Array.isArray(cached) && cached.length > 0) {
      return { success: true, data: cached };
    }
  }

  const res = await apiReq('/merlitech/stdLesons', {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  if (res.success) {
    const list = Array.isArray(res.data)
      ? res.data
      : res.data?.lessons || [];

    setCash('studentLessons', list);

    return {
      success: true,
      data: list,
    };
  }

  return res;
}

export async function fetchCourses(forceRefresh = false) {
  if (!forceRefresh) {
    const cached = getCash('studentCourses');

    if (Array.isArray(cached) && cached.length > 0) {
      return { success: true, data: cached };
    }
  }

  const res = await apiReq('/merlitech/enrolledCourses', {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  if (res.success) {
    const list = Array.isArray(res.data)
      ? res.data
      : res.data?.courses || [];

    setCash('studentCourses', list);

    return {
      success: true,
      data: list,
    };
  }

  return res;
}
