export const liveMode =
  (process.env.NEXT_PUBLIC_IGLUU_MODE ??
    process.env.NEXT_PUBLIC_BOOKINFY_MODE) === "live";
