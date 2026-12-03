import { useEffect, useState } from "react";
import {
  hasStoredSession,
  onSupabaseClient,
  supabaseClient,
} from "../../services/supabase/SupabaseService";

/* Browsers report a dropped request as "Load failed" or "Failed to fetch"; show this instead. */
const UNREACHABLE_MESSAGE =
  "We could not reach the server. Check your connection and try again.";

/* Long enough to outlast a cell handover or a suspended webview, short enough to feel like one press. */
const RETRY_DELAY_MS = 800;

/* Status 0 means no answer at all, so nothing was created and retrying is safe.
   Any answered error is reported as it is. */
const unreachable = (error) => Boolean(error) && error.status === 0;

const asUnreachable = (error) => {
  const reported = new Error(UNREACHABLE_MESSAGE);
  reported.name = error?.name || "Error";
  reported.status = 0;
  reported.cause = error;
  return reported;
};

/* Makes one auth call, retries once on no answer, and never rejects,
   so the form can always re-enable its button and report the error. */
const settle = async (call) => {
  try {
    let result = await call();
    if (unreachable(result.error)) {
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      result = await call();
    }
    if (unreachable(result.error)) {
      return { data: result.data ?? null, error: asUnreachable(result.error) };
    }
    return result;
  } catch (error) {
    return { data: null, error: asUnreachable(error) };
  }
};
/* @returns {{ user: object|null, loading: boolean, signIn: Function, signUp: Function, signOut: Function }} */
export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    // The client arrives after the effect may be torn down, so whichever happens second unsubscribes.
    let cancelled = false;
    let subscription = null;
    let stopWaiting = null;
    const attach = (client) => {
      if (cancelled) return;
      client.auth.getUser().then(({ data }) => {
        if (cancelled) return;
        setUser(data?.user ?? null);
        setLoading(false);
      });
      subscription = client.auth.onAuthStateChange((event, session) => {
        setUser(session?.user ?? null);
        setLoading(false);
      }).data.subscription;
      if (cancelled) subscription.unsubscribe();
    };
    // No stored session means nobody is signed in, so the auth library isn't loaded for them.
    // It loads as soon as anyone signs in, and this attaches to that client.
    if (hasStoredSession()) {
      supabaseClient()
        .then(attach)
        .catch(() => {
          if (!cancelled) setLoading(false);
        });
    } else {
      setLoading(false);
      stopWaiting = onSupabaseClient(attach);
    }
    return () => {
      cancelled = true;
      if (stopWaiting) stopWaiting();
      if (subscription) subscription.unsubscribe();
    };
  }, []);
  const signIn = async (email, password) =>
    settle(async () =>
      (await supabaseClient()).auth.signInWithPassword({
        email,
        password,
      }),
    );
  // Saved in user metadata, where the trigger that creates email_preferences reads it.
  const signUp = async (email, password, { marketingOptIn = true } = {}) =>
    settle(async () =>
      (await supabaseClient()).auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: undefined,
          data: { marketing_opt_in: Boolean(marketingOptIn) },
        },
      }),
    );
  const signOut = async () => {
    const { error } = await settle(async () =>
      (await supabaseClient()).auth.signOut(),
    );
    return { error };
  };
  return {
    user,
    loading,
    signIn,
    signUp,
    signOut,
  };
}
