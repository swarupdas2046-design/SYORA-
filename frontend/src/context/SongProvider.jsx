import { createContext, useState } from "react"

export const SongContext = createContext()

const SongProvider = ({children}) => {
const [loading, setLoading] = useState(false)
const [song, setSong] = useState({
  "url": "https://ik.imagekit.io/swarup2046/SYORa/Songs/Jatt_Mehkma__RiskyjaTT.CoM__Kww7Cvu8xA.mp3",
  "posterUrl": "https://ik.imagekit.io/swarup2046/SYORa/posters/Jatt_Mehkma__RiskyjaTT.CoM__ZfGTQpiAvE.jpg",
  "title": "Jatt Mehkma (RiskyjaTT.CoM)",
  "mood": "happy",
})


  return <SongContext.Provider value={{song,setSong,loading,setLoading}} >
    {children}
  </SongContext.Provider> 
}

export default SongProvider