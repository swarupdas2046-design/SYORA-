import { createContext } from "react";

/**
 * React Context managing global music playback state across pages:
 * current track, active queue, shuffle/repeat, favorite IDs, and
 * session tracking.
 */
export const SongContext = createContext(null);
