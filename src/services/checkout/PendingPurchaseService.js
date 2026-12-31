const STORAGE_KEY = "pendingPurchase";
// Enough for a few checkouts open at once; older ones are dropped.
const KEPT = 5;

const readAll = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    // A purchase saved by an older build is one object with no session id.
    return (Array.isArray(saved) ? saved : [saved]).filter(Boolean);
  } catch {
    return [];
  }
};

/* Keeps what a checkout holds for the success page, under its own session, so two open checkouts never mix. */
export function savePending(sessionId, purchase) {
  try {
    const others = readAll().filter((held) => held.sessionId !== sessionId);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([...others, { ...purchase, sessionId }].slice(-KEPT)),
    );
  } catch {
    // With storage blocked, the server still saves the order.
  }
}

const isFor = (sessionId) => (held) =>
  !held.sessionId || held.sessionId === sessionId;

export const readPending = (sessionId) =>
  readAll().filter(isFor(sessionId)).at(-1) ?? null;

/* Hands a checkout's purchase over once: a second call, or a reload of the success page, gets null. */
export function takePending(sessionId) {
  const pending = readPending(sessionId);
  if (!pending) return null;
  const others = readAll().filter((held) => !isFor(sessionId)(held));
  try {
    if (others.length)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(others));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    return null;
  }
  return pending;
}
