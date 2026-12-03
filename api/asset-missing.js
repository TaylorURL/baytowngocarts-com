// vercel.json sends missing /assets files here. The /assets header rule makes any answer immutable for a year,
// so this handler's own no-store header stops a 404 from being cached and replayed.
export default function handler(request, response) {
  response.setHeader("Cache-Control", "no-store, max-age=0");
  response.setHeader("Content-Type", "text/plain; charset=utf-8");
  response.status(404).send("Not found");
}
