export function generateId(): string {
  return `req_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}