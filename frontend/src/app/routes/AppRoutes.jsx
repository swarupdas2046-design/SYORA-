import { lazy } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router'
const Login = lazy(() => import("../../features/auth/pages/Login"))
const Register = lazy(() => import("../../features/auth/pages/Register"))
const AuthLayouts = lazy(() => import("../layouts/AuthLayouts"))
const App = lazy(() => import("../../App"))
const AppRoutes = () => {

    const allRoutes = createBrowserRouter([
        {
            path:"/dashboard",
            element:<App/>,
        },
        {
            path:"/",
            element:<AuthLayouts/>,
            children:[
            {
                path: "",
                element: <Login />,
            },
            {
                path: "register",
                element: <Register />,
            }
            ]
        }
    ])

    return <RouterProvider router={allRoutes} />
}

export default AppRoutes