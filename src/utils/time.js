/**
 * Dynamic User Timezone Detection and Formatting Utility
 * Automatically adapts to each visitor's local browser timezone / location
 * (e.g. New York -> EDT/EST, Pakistan -> PKT, India -> IST, London -> BST/GMT, Tokyo -> JST)
 */

export const getUserTimeZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch (e) {
    return 'UTC';
  }
};

export const formatEventTime = (utcIsoString) => {
  if (!utcIsoString) {
    return { dateStr: 'TBD', localTime: 'TBD', istTime: 'TBD', utcTime: 'TBD', timeZone: 'UTC' };
  }

  const date = new Date(utcIsoString);
  if (isNaN(date)) {
    return { dateStr: 'Invalid Date', localTime: 'Invalid Date', istTime: 'Invalid Date', utcTime: 'Invalid Date', timeZone: 'UTC' };
  }

  const userTz = getUserTimeZone();

  // Dynamic user's local time with timezone code (e.g., "10:30 PM EDT", "08:00 PM PKT", "08:30 PM IST", "03:00 PM UTC")
  const localTime = new Intl.DateTimeFormat('en-US', {
    timeZone: userTz,
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short'
  }).format(date);

  // Universal UTC time
  const utcTime = new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short'
  }).format(date);

  // Local Date in user's timezone (e.g., "Fri, Aug 28, 2026")
  const dateStr = new Intl.DateTimeFormat('en-US', {
    timeZone: userTz,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(date);

  return {
    dateStr,
    localTime,
    istTime: localTime, // backward compatibility alias
    utcTime,
    timeZone: userTz
  };
};
