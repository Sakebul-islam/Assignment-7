import "server-only";
import { connection } from "next/server";
import { dhakaDay } from "@/lib/format";

// With Cache Components the clock may only be read at request time,
// so wait for the incoming request before computing "today" (Asia/Dhaka).
export async function requestToday() {
  await connection();
  return dhakaDay();
}
