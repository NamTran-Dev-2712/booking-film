export function generateOrderCode(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const MM = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');

  // random 4 số để tránh trùng nếu tạo cùng 1 giây
  const rand = Math.floor(1000 + Math.random() * 9000);

  return `${yyyy}${MM}${dd}${hh}${mm}${ss}${rand}`;
}
