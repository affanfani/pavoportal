import axios from 'axios';

const apiBaseUrl = import.meta.env.VITE_PAVO_API_URL;

export async function notifySlack(message) {
  try {
    console.log('🔔 Sending notifySlack with message:', message);
    await axios.post(`${apiBaseUrl}/api/v1/admin/notifications/slack`, {
      text: message
    });
  } catch (error) {
    console.error('Error sending Slack notification:', error);
  }
}

export async function sendEmailNotification(message) {
  try {
    console.log('🔔 Sending notifyEmail with message:', message);
    await axios.post(`${apiBaseUrl}/api/v1/admin/notifications/email`, {
      subject: 'Policy Warning',
      body: message
    });
  } catch (error) {
    console.error('Error sending email notification:', error);
  }
}
