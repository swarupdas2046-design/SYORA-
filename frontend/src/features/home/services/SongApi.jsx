import axios from 'axios'
const apiInstance = axios.create({
    baseURL:`http://localhost:3000/api`,
    credentials: true,
})

export const SongApi = async({mood})=>{
    const response = await apiInstance.get('/song?mood='+mood)
    console.log(response.data)
    return response.data
}
