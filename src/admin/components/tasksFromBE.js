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
   FETCH TASKS
------------------------------ */
export async function fetchTasks(force = false) {
  const cached = getCash('tasks');

  if (!force && cached?.length) {
    return {
      success: true,
      data: cached,
    };
  }

  const res = await apiReq(
    '/merlitech/getAllTask',
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  );

  if (res.success) {
    const tasks = res.data || [];
    setCash('tasks', tasks);
  }

  return res;
}

/* -----------------------------
   FETCH COURSES
------------------------------ */
export async function fetchCourses() {
  return apiReq(
    '/merlitech/courses',
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  );
}

/* -----------------------------
   FETCH GROUPS
------------------------------ */
export async function fetchGroups() {
  const res = await apiReq(
    '/merlitech/getGroups',
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  );

  console.log('GROUP API RESULmxcvcnmmnvcnvcT', res);

  return res;
}

/* -----------------------------
   FETCH STUDENTS
------------------------------ */
export async function fetchStudents() {
  return apiReq(
    '/merlitech/allSt',
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  );
}

/* -----------------------------
   CREATE TASK
------------------------------ */
export async function createTaskReq(formData) {
  let attenders = [];

  if (formData.targetType === 'students') {
    attenders = formData.students || [];
  }

  if (
    formData.targetType === 'group' &&
    formData.groupId
  ) {
    const membersRes = await apiReq(
      '/merlitech/getGroupMembers',
      {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          groupId: formData.groupId,
          id: formData.groupId,
        }),
      }
    );

    if (membersRes.success) {
      const members = Array.isArray(
        membersRes.data
      )
        ? membersRes.data
        : membersRes.data?.members ||
          membersRes.data?.students ||
          [];

      attenders = members.map(member =>
        typeof member === 'object'
          ? member._id || member.id
          : member
      );
    }
  }

  const payload = {
    name: formData.name,
    description:
      formData.description ||
      'Task description will appear here',

    targetType:
      formData.targetType || 'course',

    groupId:
      formData.targetType === 'group'
        ? formData.groupId
        : null,

    attenders,

    dueDate: formData.dueDate
      ? new Date(
          formData.dueDate
        ).toISOString()
      : null,

    link: formData.link || '',

    course: formData.courseId,
  };

  const res = await apiReq(
    '/merlitech/addTask',
    {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    }
  );

  if (res.success) {
    const newTask =
      res.data?.task || res.data;

    const cached =
      getCash('tasks') || [];

    setCash('tasks', [
      ...cached,
      newTask,
    ]);
  }

  return res;
}

/* -----------------------------
   UPDATE TASK
------------------------------ */
export async function updateTaskReq(
  taskId,
  formData
) {
  const payload = {
    name: formData.name,
    dueDate: formData.dueDate,
    status: formData.status,
  };

  const res = await apiReq(
    `/merlitech/updateTask/${taskId}`,
    {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    }
  );

  if (res.success) {
    const updatedTask =
      res.data?.task || res.data;

    const cached =
      getCash('tasks') || [];

    setCash(
      'tasks',
      cached.map(task =>
        (task._id || task.id) === taskId
          ? updatedTask
          : task
      )
    );
  }

  return res;
}

/* -----------------------------
   DELETE TASK
------------------------------ */
export async function deleteTaskReq(
  taskId
) {
  const res = await apiReq(
    `/merlitech/deleteTask/${taskId}`,
    {
      method: 'DELETE',
      headers: getAuthHeaders(),
    }
  );

  if (res.success) {
    const cached =
      getCash('tasks') || [];

    setCash(
      'tasks',
      cached.filter(
        task =>
          (task._id || task.id) !==
          taskId
      )
    );
  }

  return res;
}