export function dateToBookingString(date: Date) {
  const pad = (n: number) => n.toString().padStart(2, '0');

  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1); // Months are 0-based
  const year = date.getFullYear();
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());

  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

export function formatDate(date: Date, format: string): string {
  const pad = (n: number, len = 2) => n.toString().padStart(len, '0');

  const map: Record<string, string> = {
    yyyy: date.getFullYear().toString(),
    MM: pad(date.getMonth() + 1), // Correct: months are 0-based
    dd: pad(date.getDate()), // Correct: getDate(), not getDay()
    HH: pad(date.getHours()),
    mm: pad(date.getMinutes()),
    ss: pad(date.getSeconds()),
  };
  return format.replace(/yyyy|MM|dd|HH|mm|ss/g, (match) => map[match]);
}
