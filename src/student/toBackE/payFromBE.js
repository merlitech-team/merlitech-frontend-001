import { getCash, setCash } from '../cashe';
import { apiReq } from '../toBackend/api';

function getAuthHeaders() {
  const user = getCash('user');

  const headers = {
    'Content-Type': 'application/json',
  };

  if (user?.token) {
    headers.Authorization = `Bearer ${user.token}`;
  }

  return headers;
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

/* -----------------------------
   PAYMENT INFO
----------------------------- */

export async function getPaymentInfo() {
  try {
    const user = getCash('user');

    const courses =
      user?.courses || [];

    const courseCount =
      courses.length;

    return {
      success: true,
      data: {
        name:
          user?.name ||
          'Unknown Student',

        email:
          user?.email ||
          'No Email',

        courseCount,

        totalAmount:
          courseCount * 10000,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}