import { Shift, Screening, ShiftWithFilms } from "../../shared/types.js";

// A film belongs to a shift if it's on the same screen and runs entirely
// within the shift's start/end times.
export function matchShiftsToFilms(
  shifts: Shift[],
  screenings: Screening[]
): ShiftWithFilms[] {
  return shifts.map((shift) => {
    const shiftStartMs = new Date(shift.startTime).getTime();
    const shiftEndMs = new Date(shift.endTime).getTime();

    const films = screenings.filter((s) => {
      if (s.screen !== shift.screen) return false;
      const filmStartMs = new Date(s.startTime).getTime();
      const filmEndMs = filmStartMs + s.durationMins * 60_000;
      return filmStartMs >= shiftStartMs && filmEndMs <= shiftEndMs;
    });

    // Sort by start time
    films.sort((a, b) => a.startTime.localeCompare(b.startTime));

    return { ...shift, films };
  });
}
