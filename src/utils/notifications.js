import axios from 'axios';

const apiBaseUrl = import.meta.env.VITE_PAVO_API_URL;

export async function notifySlack(entryType, name) {
  try {
    console.log('🔔 Sending notifySlack with:', entryType, name);
    /*await axios.post(`${apiBaseUrl}/api/v1/notifications/slack`, {
      entry_type: entryType,
      name: name
    });*/
  } catch (error) {
    console.error('Error sending Slack notification:', error);
  }
}

export async function sendEmailNotification(entryType, name) {
  try {
    console.log('🔔 Sending notifyEmail with:', entryType, name);
    /*await axios.post(`${apiBaseUrl}/api/v1/notifications/email`, {
      subject: 'Policy Warning',
      body: message
    });*/
  } catch (error) {
    console.error('Error sending email notification:', error);
  }
}
