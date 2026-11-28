import axios from 'axios';

declare const __API_BASE_URL__: string;

const envApiUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
const rawApiUrl = envApiUrl || __API_BASE_URL__ || 'http://127.0.0.1:8000';
export const API_BASE_URL = rawApiUrl.replace(/\/+$/, '');

export async function apiRequest<T = any>(
  path: string,
  method: string = 'GET',
  body?: object
): Promise<T> {
  const token = localStorage.getItem('wms_access_token');
  const headers: Record<string, string> = {};

  if (token) {
    headers['Authorization'] = 'Bearer ' + token;
  }

  try {
    const response = await axios({
      url: API_BASE_URL + path,
      method: method,
      data: body,
      headers: headers,
    });
    return response.data;
  } catch (err: any) {
    if (err.response && err.response.data) {
      if (err.response.data.detail) {
        throw new Error(err.response.data.detail);
      }
      if (err.response.data.message) {
        throw new Error(err.response.data.message);
      }
    }
    throw new Error('Request failed. Please try again.');
  }
}
