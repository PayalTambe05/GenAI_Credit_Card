import axios from 'axios';
const BASE = 'http://localhost:4000';

export async function sendMessage(text, userId='u1') {
  const res = await axios.post(`${BASE}/api/message`, { text, userId });
  return res.data;
}

export async function getMockDB() {
  const res = await axios.get(`${BASE}/api/mockdb`);
  return res.data;
}
