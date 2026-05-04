const API_URL = '/api';

export const getToken = () => localStorage.getItem('access_token');
export const getRefreshToken = () => localStorage.getItem('refresh_token');
export const setToken = (token) => localStorage.setItem('access_token', token);
export const setRefreshToken = (token) => localStorage.setItem('refresh_token', token);
export const removeToken = () => localStorage.removeItem('access_token');
export const removeRefreshToken = () => localStorage.removeItem('refresh_token');

const refreshAccessToken = async () => {
  const refresh = getRefreshToken();
  if (!refresh) throw new Error('No refresh token');

  const response = await fetch(`${API_URL}/auth/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  });

  if (!response.ok) throw new Error('Refresh failed');

  const data = await response.json();
  setToken(data.access);
  return data.access;
};

export const apiCall = async (method, endpoint, data = null, retry = true) => {
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`,
  };

  const options = {
    method,
    headers,
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  let response = await fetch(`${API_URL}${endpoint}`, options);
  
  if (response.status === 401 && retry) {
    try {
      const newToken = await refreshAccessToken();
      headers.Authorization = `Bearer ${newToken}`;
      options.headers = headers;
      response = await fetch(`${API_URL}${endpoint}`, options);
    } catch (error) {
      removeToken();
      removeRefreshToken();
      window.location.href = '/auth';
      throw new Error('Authentication failed');
    }
  }
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json();
};

export const apiCallFormData = async (method, endpoint, formData) => {
  const headers = {
    Authorization: `Bearer ${getToken()}`,
  };

  const options = {
    method,
    headers,
    body: formData,
  };

  const response = await fetch(`${API_URL}${endpoint}`, options);
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json();
};
