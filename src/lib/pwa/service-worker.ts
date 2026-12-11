/** Messages understood by public/sw.js. */
export type ServiceWorkerMessage = { type: "CACHE_SHELL" } | { type: "CLEAR_PAGES" };

export async function postToServiceWorker(message: ServiceWorkerMessage): Promise<void> {
  // The worker is only registered in production builds.
  if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
  const registration = await navigator.serviceWorker.ready;
  registration.active?.postMessage(message);
}
