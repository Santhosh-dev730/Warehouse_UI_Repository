declare const __API_BASE_URL__: string;

const envApiUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
const rawApiUrl = envApiUrl || __API_BASE_URL__ || 'http://127.0.0.1:8000';
export const API_BASE_URL = rawApiUrl.replace(/\/+$/, '');

export function getToken(): string | null {
  return localStorage.getItem('wms_access_token');
}

export async function apiRequest<T = any>(
  path: string,
  method: string = 'GET',
  body?: object
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = 'Bearer ' + token;
  }

  const fetchOptions: RequestInit = {
    method: method,
    headers: headers,
  };

  if (body !== undefined) {
    fetchOptions.body = JSON.stringify(body);
  }

  const response = await fetch(API_BASE_URL + path, fetchOptions);

  if (response.status === 204) {
    return {} as T;
  }

  let data: any = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    let message = 'Request failed. Please try again.';
    if (data && data.detail) {
      message = data.detail;
    } else if (data && data.message) {
      message = data.message;
    }
    throw new Error(message);
  }

  return data as T;
}
