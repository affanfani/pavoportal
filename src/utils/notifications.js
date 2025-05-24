import axios from 'axios';
import { useAuthStore } from "@/stores/authStore";

const apiBaseUrl = import.meta.env.VITE_PAVO_API_URL;

export async function notifySlack(entryType, name) {
  try {    
    const authStore = useAuthStore();
    const authToken = authStore.getAuthToken;
    console.log("API base URL:", apiBaseUrl);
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
