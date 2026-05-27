import { getScreeningsForDates } from "../../data/scraper/api.js";
import { getDb, upsertScreenings, updateSyncStatus } from "../db.js";
import { startOfToday } from "date-fns";

export async function syncScreenings(): Promise<{ count: number }> {
  // Get unique dates from shifts in the DB, from the start of today onwards.
  // (The shifts API also serves today's remaining shifts, so today's
  // screenings must be fetched for them to match.)
  const db = getDb();
  const fromDate = startOfToday().toISOString();
  const rows = db
    .query(
      `SELECT DISTINCT substr(start_time, 1, 10) as date_str
       FROM shifts
       WHERE start_time >= ?
       ORDER BY date_str`
    )
    .all(fromDate) as { date_str: string }[];

  const dates = rows.map((r) => r.date_str);
  console.log(`Syncing screenings for ${dates.length} dates...`);

  const screenings = await getScreeningsForDates(dates);
  console.log(`Fetched ${screenings.length} screenings`);

  upsertScreenings(screenings);
  updateSyncStatus("screenings", true);

  return { count: screenings.length };
}
