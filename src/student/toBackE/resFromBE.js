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

/* -----------------------------
   FETCH ALL RESOURCES (ADMIN)
----------------------------- */

export async function fetchResources(
  forceRefresh = false
) {
  if (!forceRefresh) {
    const cached =
      getCash('resources');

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
    '/merlitech/getAllResources',
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  );

  if (res.success) {
    const list = Array.isArray(res.data)
      ? res.data
      : res.data?.resources || [];

    setCash('resources', list);

    return {
      success: true,
      data: list,
    };
  }

  return res;
}

/* -----------------------------
   FETCH STUDENT RESOURCES
----------------------------- */

export async function fetchStudentResources(
  forceRefresh = false
) {
  if (!forceRefresh) {
    const cached = getCash(
      'studentResources'
    );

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
    '/merlitech/studentRes',
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  );

  if (res.success) {
    const list = Array.isArray(res.data)
      ? res.data
      : res.data?.resources || [];

    setCash('studentResources', list);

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
  const cached =
    getCash('courses');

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

/* -----------------------------
   CREATE RESOURCE
----------------------------- */

export async function createResourceReq(
  formData
) {
  const payload = {
    title: formData.title,
    course: formData.courseId,
    link: formData.link,
  };

  const res = await apiReq(
    '/merlitech/addresource',
    {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    }
  );

  return res;
}

/* -----------------------------
   DELETE RESOURCE
----------------------------- */

export async function deleteResourceReq(
  resourceId
) {
  const res = await apiReq(
    `/merlitech/deleteRes/${resourceId}`,
    {
      method: 'DELETE',
      headers: getAuthHeaders(),
    }
  );

  if (res.success) {
    const cached =
      getCash('resources') || [];

    setCash(
      'resources',
      cached.filter(
        resource =>
          (resource._id ||
            resource.id) !==
          resourceId
      )
    );
  }

  return res;
}
