import axios from 'axios'

const apiInstance = axios.create({
    baseURL: 'http://localhost:3000/api',
    withCredentials:true
})

// apiInstance.interceptors.response.use(
//     (response) => response,
//     (error) => {
//         if (error.response && error.response.status === 401) {
//             // Handle unauthorized error (e.g., redirect to login page)
//             console.error('Unauthorized access. Redirecting to login page.');
//             // You can use a router to redirect to the login page
//             // For example, if you're using React Router:
//             // window.location.href = '/login';
//         }
//         return Promise.reject(error);
//     }
// )

export const registerApi = async (userdata) => {
    const response = await apiInstance.post('/auth/register', userdata)
    // console.log("RegisterUser Data:---->",response.data);
    
    return response.data
}

export const loginApi = async (userdata) => {
    const response = await apiInstance.post('/auth/login', userdata)
    // console.log("LoginUser Data:---->",response.data);
    
    return response.data
}

export const logoutApi = async () => {
    const response = await apiInstance.get('/auth/logout')
    return response.data 
}

export const getMeApi = async () => {
    const response = await apiInstance.get('/auth/get-me')
    return response.data
}