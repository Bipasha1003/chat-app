import axios from 'axios';
import { API_BASE_URL } from './config';

const api = axios.create({ baseURL: `${API_BASE_URL}/api` });

export async function fetchMessages() {
  try {
    const res = await api.get('/messages');
    return res.data;
  } catch (err) {
    console.error('fetchMessages failed:', err.message);
    throw err;
  }
}

export async function sendMessageApi(sender, text) {
  try {
    const res = await api.post('/messages', { sender, text });
    return res.data;
  } catch (err) {
    console.error('sendMessageApi failed:', err.message);
    throw err;
  }
}
