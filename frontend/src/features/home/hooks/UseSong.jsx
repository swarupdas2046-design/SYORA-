import { useContext } from "react";
import { SongContext } from "../../../context/SongProvider";
import { SongApi } from "../services/SongApi";

const UseSong = () => {
  const { song, setSong, loading, setLoading } = useContext(SongContext);

  const handleGetSong = async ({ mood }) => {
    setLoading(true);
    try {
        console.log("mood:--->",mood);
        
      const response = await SongApi({ mood });
      console.log(response);
      
      setSong(response.data);
      return response;
    } finally {
      setLoading(false);
    }
  };

  return { song, handleGetSong, loading };
};

export default UseSong;