import { useEffect, useState } from "react";
import {
  hasStoredSession,
  supabaseClient,
} from "../../services/supabase/SupabaseService";
/* @returns {{ isStaff: boolean, loading: boolean, refetch: Function }} */
export function useAdmin() {
  const [isStaff, setIsStaff] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    // No stored session means not staff, without loading the auth library. Checked on mount,
    // so a sign-in on this page shows staff links after the next load.
    if (!hasStoredSession()) {
      setLoading(false);
      return;
    }
    checkStaffStatus();
  }, []);
  const checkStaffStatus = async () => {
    try {
      const {
        data: { user },
      } = await (await supabaseClient()).auth.getUser();
      if (!user) {
        setIsStaff(false);
        setLoading(false);
        return;
      }
      // Unfiltered: the staff table's policy only returns the signed-in account's own row.
      const { data, error } = await (
        await supabaseClient()
      )
        .from("staff")
        .select("id")
        .single();
      if (error) {
        const msg = error.message || "";
        if (error.code === "PGRST116") {
          setIsStaff(false);
        } else if (
          error.code === "42P01" ||
          msg.includes("relation") ||
          msg.includes("does not exist")
        ) {
          console.warn(
            "[useAdmin] Staff table does not exist yet. Please run the setup SQL.",
          );
          setIsStaff(false);
        } else if (
          msg.includes("Load failed") ||
          msg.includes("Failed to fetch") ||
          msg.includes("cancelled") ||
          msg.includes("aborted") ||
          msg.includes("NetworkError") ||
          error.name === "AbortError" ||
          !msg
        ) {
          setIsStaff(false);
        } else {
          console.warn(
            "[useAdmin] Staff check returned an error:",
            msg || error,
          );
          setIsStaff(false);
        }
      } else {
        setIsStaff(!!data);
      }
    } catch (error) {
      const msg = error?.message || "";
      if (!(
        msg.includes("Load failed") ||
        msg.includes("Failed to fetch") ||
        msg.includes("cancelled") ||
        msg.includes("aborted") ||
        msg.includes("NetworkError") ||
        error?.name === "AbortError" ||
        !msg
      )) {
        console.warn("[useAdmin] Staff check threw:", msg || error);
      }
      setIsStaff(false);
    } finally {
      setLoading(false);
    }
  };
  return {
    isStaff,
    loading,
    refetch: checkStaffStatus,
  };
}
