import { formatDistanceToNow, format } from 'date-fns';

/** Format a date as relative time, e.g. "3 days ago" */
export const timeAgo = (date) => {
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  } catch {
    return '—';
  }
};

/** Format a date as "Jan 12, 2024" */
export const formatDate = (date) => {
  try {
    return format(new Date(date), 'MMM d, yyyy');
  } catch {
    return '—';
  }
};

/** Shorten a commit hash to 7 chars */
export const shortHash = (hash = '') => hash.slice(0, 7);

/** Get initials from a username for avatar fallback */
export const getInitials = (username = '') =>
  username.slice(0, 2).toUpperCase();

/** Generate a consistent HSL color from a string */
export const stringToColor = (str = '') => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 55%, 40%)`;
};

/** Format bytes to human-readable */
export const formatBytes = (bytes = 0) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/** Get language/icon label from mime type */
export const mimeToLanguage = (mimeType = '') => {
  const map = {
    'text/javascript': 'JavaScript',
    'text/typescript': 'TypeScript',
    'text/x-python': 'Python',
    'text/x-java': 'Java',
    'text/html': 'HTML',
    'text/css': 'CSS',
    'application/json': 'JSON',
    'text/markdown': 'Markdown',
    'text/x-go': 'Go',
    'text/x-rust': 'Rust',
    'text/x-c++': 'C++',
    'text/x-c': 'C',
    'text/yaml': 'YAML',
    'text/x-shellscript': 'Shell',
    'text/x-ruby': 'Ruby',
    'text/plain': 'Text',
  };
  return map[mimeType] || 'Text';
};

/** Detect CodeMirror language from file path */
export const getLanguageMode = (filePath = '') => {
  const ext = filePath.split('.').pop()?.toLowerCase();
  const modes = {
    js: 'javascript', jsx: 'javascript', ts: 'javascript', tsx: 'javascript',
    json: 'json', html: 'html', css: 'css', md: 'markdown',
    py: 'python', java: 'java', go: 'go', rs: 'rust',
    cpp: 'cpp', c: 'c', sh: 'shell', rb: 'ruby',
    yml: 'yaml', yaml: 'yaml', xml: 'xml', sql: 'sql',
  };
  return modes[ext] || 'text';
};

/** Extract error message from axios error */
export const getErrorMessage = (err) =>
  err?.response?.data?.message || err?.message || 'Something went wrong.';

/** Clamp a number */
export const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
