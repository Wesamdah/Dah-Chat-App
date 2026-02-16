import Pusher from "pusher-js";

declare global {
  // eslint-disable-next-line no-var
  var _pusherClient: Pusher | undefined;
}

export function getPusherClient() {
  if (typeof window === "undefined") return null;

  if (!globalThis._pusherClient) {
    const key = process.env.NEXT_PUBLIC_PUSHER_KEY;
    const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;

    if (!key || !cluster) {
      console.warn("Missing NEXT_PUBLIC_PUSHER env vars");
      return null;
    }

    globalThis._pusherClient = new Pusher(key, {
      cluster,
      enabledTransports: ["ws", "wss"],
      authEndpoint: "/api/pusher/auth",
    });
  }

  return globalThis._pusherClient;
}
