import { supabaseClient } from "../supabase/SupabaseService";
import {
  midnightOn,
  partsAt,
  weekStartOn,
} from "../../utils/dates/TimeZoneUtility.js";

/* @param {string} timeRange - "today" | "week" | "month" | "quarter" | "year"
   @returns {Promise<Array>} traffic records, staff-only pages excluded */
export const getTrafficStats = async (timeRange = "today") => {
  try {
    let startDate;
    // Ranges use the track's time zone, so they read the same from anywhere.
    const { year, month, day } = partsAt(new Date());
    switch (timeRange) {
      case "week":
        startDate = weekStartOn(year, month, day);
        break;
      case "month":
        startDate = midnightOn(year, month, 1);
        break;
      case "quarter":
        startDate = midnightOn(year, Math.floor((month - 1) / 3) * 3 + 1, 1);
        break;
      case "year":
        startDate = midnightOn(year, 1, 1);
        break;
      case "today":
      default:
        startDate = midnightOn(year, month, day);
    }
    const { data, error } = await (
      await supabaseClient()
    )
      .from("site_traffic")
      .select(
        "timestamp, page_path, user_agent, referrer, city, region, country",
      )
      .gte("timestamp", startDate.toISOString())
      .neq("page_path", "/traffic")
      .neq("page_path", "/staff")
      .not("page_path", "like", "/purchase%")
      .order("timestamp", { ascending: false });
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching traffic stats:", error);
    return [];
  }
};
