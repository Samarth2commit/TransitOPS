function twilioMessage(properties, sid, payload) {
  const account = properties.TWILIO_ACCOUNT_SID;
  const auth = Utilities.base64Encode(`${account}:${properties.TWILIO_AUTH_TOKEN}`);
  const path = sid ? `/${encodeURIComponent(sid)}` : '';
  const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(account)}/Messages${path}.json`;
  const options = { headers: { Authorization: `Basic ${auth}` }, muteHttpExceptions: true, followRedirects: false };
  if (payload) {
    options.method = 'post';
    options.payload = payload;
  }
  const response = UrlFetchApp.fetch(url, options);
  const result = JSON.parse(response.getContentText());
  if (response.getResponseCode() >= 400) return { error: result.code || response.getResponseCode() };
  if (!result.sid || !result.status || (sid && sid !== result.sid)) throw new Error('Unknown message status');
  return { sid: result.sid, status: result.status, errorCode: result.error_code || null };
}

function sendDispatch(notification, driver, properties) {
  try {
    if (notification.channel === 'Email') {
      if (MailApp.getRemainingDailyQuota() < 1) {
        notification.status = 'quota exhausted';
        return;
      }
      MailApp.sendEmail(driver.email, 'TransitOPS • ' + notification.event, notification.message);
      notification.status = 'submitted';
    } else {
      const body = properties.TWILIO_CONTENT_SID
        ? {
            From: `whatsapp:${properties.TWILIO_WHATSAPP_FROM}`,
            To: `whatsapp:${driver.phone}`,
            ContentSid: properties.TWILIO_CONTENT_SID,
            ContentVariables: JSON.stringify({ '1': notification.event || 'TransitOPS', '2': notification.message })
          }
        : {
            From: `whatsapp:${properties.TWILIO_WHATSAPP_FROM}`,
            To: `whatsapp:${driver.phone}`,
            Body: notification.message
          };
      const result = twilioMessage(properties, null, body);
      if (result.error) {
        notification.status = 'failed';
        notification.errorCode = result.error;
      } else {
        Object.assign(notification, result);
      }
    }
  } catch {
    notification.status = 'unconfirmed';
  }
}

function checkDelivery(notification, properties) {
  try {
    const result = twilioMessage(properties, notification.sid);
    if (result.error) return false;
    const checkedAt = new Date().toISOString();
    if (!notification.history) notification.history = [];
    if (notification.status !== result.status) notification.history.push({ status: notification.status, time: notification.checkedAt || notification.time });
    Object.assign(notification, result, { checkedAt });
    return true;
  } catch {
    return false;
  }
}
