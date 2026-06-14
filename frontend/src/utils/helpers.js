/**
 * Debounce a function call
 */
export const debounce = (fn, delay = 300) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

/**
 * Deep clone a plain object
 */
export const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

/**
 * Generate a random cart key
 */
export const makeCartKey = (itemId, customizations = {}) =>
  `${itemId}_${JSON.stringify(customizations)}`;

/**
 * Safely parse JSON, returning fallback on error
 */
export const safeJSON = (str, fallback = null) => {
  try { return JSON.parse(str); } catch { return fallback; }
};

/**
 * Pick only specified keys from an object
 */
export const pick = (obj, keys) =>
  keys.reduce((acc, k) => { if (k in obj) acc[k] = obj[k]; return acc; }, {});

/**
 * Omit specified keys from an object
 */
export const omit = (obj, keys) =>
  Object.fromEntries(Object.entries(obj).filter(([k]) => !keys.includes(k)));

/**
 * Clamp a number between min and max
 */
export const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

/**
 * Convert query-param object to URLSearchParams string
 */
export const toQueryString = (params) =>
  Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== '' && v !== null)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');

/**
 * Scroll an element (or window) smoothly to a target
 */
export const scrollTo = (targetId, offset = 80) => {
  const el = document.getElementById(targetId);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: 'smooth' });
};

/**
 * Check if a value is a non-empty string
 */
export const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;

/**
 * Group an array of objects by a key
 */
export const groupBy = (arr, key) =>
  arr.reduce((acc, item) => {
    const group = item[key];
    if (!acc[group]) acc[group] = [];
    acc[group].push(item);
    return acc;
  }, {});

/**
 * Return unique values from an array
 */
export const unique = (arr) => [...new Set(arr)];

/**
 * Sleep for ms milliseconds (for testing/demo)
 */
export const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

/**
 * Get initials from a full name
 */
export const getInitials = (name = '') =>
  name.split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');

/**
 * Format file size from bytes
 */
export const formatFileSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};
