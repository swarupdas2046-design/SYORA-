import { useContext } from "react";
import { SongContext } from "../../../context/songContext";

/**
 * Convenience hook for accessing global music playback, queue, favorites,
 * feedback, and session controls.
 */
const UseSong = () => {
  return useContext(SongContext);
};

export default UseSong;
