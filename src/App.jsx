import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import Home from './pages/Home/Home' 
import HrDashboard from './pages/HrDashboard/HrDashboard'
import Signup from './pages/Signup/Signup'
import Login from './pages/Login/Login'
import { Toaster } from 'react-hot-toast'
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute'
import UserProvider from './Contexts/UserContext'
import ApplicantDashboard from './pages/ApplicantDashboard/ApplicantDashboard'
import HrRecruitment from './pages/HrRecruitment/HrRecruitment'
import ManagerDashboard from './pages/ManagerDashboard/ManagerDashboard'
import EmployeeDashboard from './pages/EmployeeDashboard/EmployeeDashboard'

function App() {
  const router = createBrowserRouter([
    {
      path: '/', 
      element: <ProtectedRoute>
        <Layout />
        </ProtectedRoute>, 
      children: [
        
        { path: "HrDashboard", element: <HrDashboard /> },
        { path: "ManagerDashboard", element: <ManagerDashboard /> },
        { path: "EmployeeDashboard", element: <EmployeeDashboard /> },
        { path: "HrRecruitment", element: <HrRecruitment /> },
        { path: "ApplicantDashboard", element: <ApplicantDashboard /> },
       
      ],
    },
        {
          path: '/',
          element: <Layout />,
          children: [
        { index: true, element: <Home /> },
        { path: "Signup", element: <Signup /> },
        { path: "Login",  element: <Login /> },
          ]

        }
  ])

  return (
    <>
      <UserProvider>
        <RouterProvider router={router} />
      </UserProvider>
      <Toaster />
    </>
  )
}

export default App

