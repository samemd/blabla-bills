import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

crons.daily(
  "delete expired meetings",
  { hourUTC: 3, minuteUTC: 0 },
  internal.meetings.deleteExpired,
);

export default crons;
