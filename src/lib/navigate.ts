/**
 * Full page load, used when the session changes. It drops the Redux store and Next's
 * page cache, so nothing from the previous user can show up for the next one.
 */
export function goTo(path: string) {
  window.location.assign(path);
}
