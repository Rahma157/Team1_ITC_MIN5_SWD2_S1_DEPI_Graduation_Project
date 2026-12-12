// تاريخ اليوم بالتوقيت المحلي بصيغة YYYY-MM-DD.
// toISOString() بترجّع التاريخ بتوقيت UTC، فبعد منتصف الليل في مصر كانت بتطلّع تاريخ امبارح.
export function todayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}
