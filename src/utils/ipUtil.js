import axios from 'axios';

export async function getUserIP() {
  try {
    const res = await axios.get('https://api.ipify.org?format=json');
    return res.data.ip;
  } catch (error) {
    console.error("Error retrieving user IP", error);
    return null;
  }
}