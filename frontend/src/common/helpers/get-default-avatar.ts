export const getDefaultAvatar = (name: string): string => {
  if (!name) return '?';

  const parts = name.trim().split(/\s+/);
  const lastTwoWords = parts.slice(-2); // Lấy 2 từ cuối

  return lastTwoWords.map(word => word[0].toUpperCase()).join('');
};
