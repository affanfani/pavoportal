import axios from 'axios';
import { useAuthStore } from "@/stores/authStore";

const apiBaseUrl = import.meta.env.VITE_PAVO_API_URL;

export async function notifySlack(entryType, name) {
  try {
    console.log('🔔 Sending notifySlack with:', entryType, name);
    const authStore = useAuthStore();
    const authToken = authStore.getAuthToken;
    await axios.post(`${apiBaseUrl}/api/v1/notifications/slack`, 
      {
        entry_type: entryType,
        name: name
      },
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );
  } catch (error) {
    console.error('Error sending Slack notification:', error);
  }
}

export async function notifyEmail(entryType, name) {
  try {
    console.log('🔔 Sending notifyEmail with:', entryType, name);
    const authStore = useAuthStore();
    const authToken = authStore.getAuthToken;
    await axios.post(`${apiBaseUrl}/api/v1/notifications/email`, 
      {
      entry_type: entryType,
      name: name
      },
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );
  } catch (error) {
    console.error('Error sending email notification:', error);
  }
}
