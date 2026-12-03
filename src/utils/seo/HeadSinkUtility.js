/* RouteMeta leaves the rendered route's head here, so the prerender step can write it into the page. */
let current = null;

export function recordHead(head) {
  current = head;
}

export function takeHead() {
  const head = current;
  current = null;
  return head;
}
