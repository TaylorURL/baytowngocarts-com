const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let client = null;
let building = null;
const waiting = new Set();

/* Auth requests give up after this long. In-app browsers can leave a request hanging forever,
   which would leave the form's button stuck disabled. */
const AUTH_TIMEOUT_MS = 12000;
const AUTH_PATH = "/auth/v1/";

const timedFetch = (input, init = {}) => {
  const target = typeof input === "string" ? input : input?.url || "";
  // Skip if the caller set its own signal, or if AbortController is missing.
  if (
    target.indexOf(AUTH_PATH) === -1 ||
    init.signal ||
    typeof AbortController === "undefined"
  ) {
    return fetch(input, init);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AUTH_TIMEOUT_MS);
  const settled = (value, failed) => {
    clearTimeout(timer);
    if (failed) throw value;
    return value;
  };
  return fetch(input, { ...init, signal: controller.signal }).then(
    (response) => settled(response, false),
    (error) => settled(error, true),
  );
};

/* Shared client, built on first use. The library loads lazily so visitors who never need it don't
   download it, and the build (which has no credentials) never connects. @returns {Promise<object>} */
export const supabaseClient = async () => {
  if (client) return client;
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      `Missing Supabase environment variables. URL: ${supabaseUrl ? "Present" : "Missing"}, Key: ${supabaseAnonKey ? "Present" : "Missing"}`,
    );
  }
  if (!building) {
    building = import("@supabase/supabase-js").then(
      ({ createClient }) => {
        client = createClient(supabaseUrl, supabaseAnonKey, {
          global: { fetch: timedFetch },
        });
        building = null;
        const announce = [...waiting];
        waiting.clear();
        announce.forEach((then) => then(client));
        return client;
      },
      (error) => {
        // Forget a failed load, so the next call can try again.
        building = null;
        throw error;
      },
    );
  }
  return building;
};

/* A session arriving in the URL: tokens in the fragment, or error codes for an expired or used link. */
const URL_SESSION = /(?:^|[#?&])(?:access_token|error_code|error_description)=/;

/* True if a session is in storage (any key in the library's namespace) or arriving in the URL from a
   mailed link. Lets callers skip loading the library for visitors who aren't signed in. */
export const hasStoredSession = () => {
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith("sb-") && key.includes("auth-token")) {
        return true;
      }
    }
  } catch {
    // If storage is blocked, the library couldn't have saved a session either.
  }
  return (
    URL_SESSION.test(window.location.hash) ||
    URL_SESSION.test(window.location.search)
  );
};

/* Calls `then` with the client as soon as one exists, so a hook that skipped loading it
   still sees a sign-in made elsewhere on the page. Returns a function that stops waiting. */
export const onSupabaseClient = (then) => {
  if (client) {
    then(client);
    return () => {};
  }
  waiting.add(then);
  return () => waiting.delete(then);
};
