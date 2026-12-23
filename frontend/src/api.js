import { localDay } from './days';

export class ApiError extends Error {
  constructor(code, field) {
    super(code);
    this.code = code;
    this.field = field;
  }
}

async function call(method, path, body) {
  const token = localStorage.getItem('token');
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: { 'content-type': 'application/json', 'x-local-day': localDay(), ...(token && { authorization: `Bearer ${token}` }) },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError('offline');
  }
  const data = await res.json().catch(() => ({}));
  if (res.ok) return data;
  if (res.status === 401 && token) window.dispatchEvent(new Event('fitquest:logout'));
  throw new ApiError(data.error ?? (res.status >= 502 ? 'offline' : 'server'), data.field);
}

const query = params => {
  const filled = Object.entries(params).filter(([, value]) => value !== '' && value != null);
  return filled.length ? `?${new URLSearchParams(filled)}` : '';
};

export const register = data => call('POST', '/auth/register', data);
export const login = data => call('POST', '/auth/login', data);
export const getMe = () => call('GET', '/auth/me');

export const getWeek = () => call('GET', '/dashboard');
export const getExercises = () => call('GET', '/exercises');

export const getWorkouts = filters => call('GET', `/workouts${query(filters)}`);
export const saveWorkout = (id, data) => (id ? call('PUT', `/workouts/${id}`, data) : call('POST', '/workouts', data));
export const deleteWorkout = id => call('DELETE', `/workouts/${id}`);

export const getMeals = day => call('GET', `/meals${query({ day })}`);
export const getMealHistory = page => call('GET', `/meals/history${query({ page })}`);
export const createMeal = data => call('POST', '/meals', data);
export const deleteMeal = id => call('DELETE', `/meals/${id}`);

export const updateUsername = username => call('PUT', '/users/username', { username });
export const updateCalorieGoal = calorieGoal => call('PUT', '/users/calorie-goal', { calorieGoal });
export const updatePassword = data => call('PUT', '/users/password', data);
export const deleteAccount = password => call('DELETE', '/users/me', { password });
