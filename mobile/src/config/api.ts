// Change this address whenever your PC receives a different local IP.
// For deployment, set EXPO_PUBLIC_API_URL to your HTTPS API base URL.
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "https://laundry-app-weld-eight.vercel.app/api"
).replace(/\/$/, "");

export function normalizePhone(value: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("0092")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = `92${digits.slice(1)}`;
  else if (!digits.startsWith("92")) digits = `92${digits}`;
  return digits;
}

export function isValidPhone(value: string): boolean {
  return /^923[0-9]{9}$/.test(normalizePhone(value));
}

export function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export async function apiRequest<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: { Accept: "application/json", "Content-Type": "application/json", ...options.headers },
    });
  } catch {
    throw new Error(`Cannot connect to ${API_BASE_URL}. Confirm the backend is running and your phone and PC are on the same network. Update the IP address if your network changed.`);
  }
  const text = await response.text();
  let data: any = {};
  try { data = text ? JSON.parse(text) : {}; } catch { throw new Error("The server returned an invalid response."); }
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status}).`);
  return data as T;
}
