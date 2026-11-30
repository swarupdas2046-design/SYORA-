import { lazy } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router'
const Login = lazy(() => import("../../features/auth/pages/Login"))
const Register = lazy(() => import("../../features/auth/pages/Register"))
const AuthLayouts = lazy(() => import("../layouts/AuthLayouts"))
const App = lazy(() => import("../../App"))
const ProtectedMainLayout = lazy(()=> import("../layouts/ProtectedMainLayout"))
const ProtectedAuthLayout = lazy(()=> import("../layouts/ProtectedAuthLayout"))

const AppRoutes = () => {
    const allRoutes = createBrowserRouter([
        {
            path:"/dashboard",
            element:<ProtectedMainLayout/>,
            children:[
                {
                    path:"",
                    element:<App/>
                }
            ]
        },
        {
            path:"/",
            element:<ProtectedAuthLayout/>,
            children:[
                {
                    path:"",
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
            ]

        }
    ])

    return <RouterProvider router={allRoutes}/>
}

export default AppRoutes