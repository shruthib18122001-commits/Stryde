/**
 * Safely format a timeSlot value, which might be a string or an object with {start, end}.
 */
export function formatTimeSlot(timeSlot: any): string {
  if (!timeSlot) return 'Anytime';
  
  if (typeof timeSlot === 'string') {
    return timeSlot;
  }
  
  if (typeof timeSlot === 'object' && timeSlot !== null) {
    if (timeSlot.start && timeSlot.end) {
      return `${timeSlot.start} – ${timeSlot.end}`;
    }
    if (timeSlot.start) return timeSlot.start;
    if (timeSlot.end) return timeSlot.end;
  }
  
  return 'Scheduled';
}
