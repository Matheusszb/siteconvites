import { initBotId } from "botid/client/core";

if (
  process.env.NEXT_PUBLIC_RSVP_BOTID === "1" &&
  location.pathname.startsWith("/c/")
) {
  initBotId({
    protect: [
      {
        path: "/c/*",
        method: "POST",
        advancedOptions: { checkLevel: "basic" },
      },
    ],
  });
}
