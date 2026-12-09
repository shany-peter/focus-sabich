/**
 * The stand's details that are not part of the menu: where it stands and when it is open.
 * The home page and the footer of every page read them from here.
 */

/** The area only. The site shows no street address. */
export const STAND_AREA = "מתחם הבורסה, רמת גן";

/** A Google Maps search for the area. Maps URLs need no API key. */
export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STAND_AREA)}`;

/** One row per group of days. `hours` is null on a day the stand is closed. */
export const OPENING_HOURS: { days: string; hours: string | null }[] = [
  { days: "ראשון עד חמישי", hours: "11:00-21:00" },
  { days: "שישי", hours: "10:00-15:00" },
  { days: "שבת", hours: null },
];
