# .gitignore

```
# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

node_modules
dist
dist-ssr
*.local

# Editor directories and files
.vscode/*
!.vscode/extensions.json
.idea
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

```

# eslint.config.js

```js
import js from '@eslint/js'
import globals from 'globals'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

export default [
  { ignores: ['dist'] },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    settings: { react: { version: '18.3' } },
    plugins: {
      react,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...react.configs.recommended.rules,
      ...react.configs['jsx-runtime'].rules,
      ...reactHooks.configs.recommended.rules,
      'react/jsx-no-target-blank': 'off',
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
]

```

# index.html

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Vite + React</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>

```

# package.json

```json
{
  "name": "hr-management-system",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "@fortawesome/fontawesome-free": "^7.2.0",
    "@tailwindcss/vite": "^4.2.1",
    "axios": "^1.13.6",
    "formik": "^2.4.9",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-hot-toast": "^2.6.0",
    "react-router-dom": "^7.13.1",
    "tailwindcss": "^4.2.1",
    "yup": "^1.7.1"
  },
  "devDependencies": {
    "@eslint/js": "^9.13.0",
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.3",
    "eslint": "^9.13.0",
    "eslint-plugin-react": "^7.37.2",
    "eslint-plugin-react-hooks": "^5.0.0",
    "eslint-plugin-react-refresh": "^0.4.14",
    "globals": "^15.11.0",
    "vite": "^5.4.10"
  }
}

```

# Project_Documentation.md

```md
# HR Management System - Frontend Documentation

## 1. Project Overview
The **HR Management System** is a modern, single-page web application (SPA) built to stream-line Human Resources tasks, employee self-service functionalities, and the overall recruitment process. The application acts as the client-side interface that is consumed by various user roles across an organization.

## 2. Technology Stack & Dependencies

*   **Core Framework**: React (v18.3.1)
*   **Build Tool**: Vite (v5.4.10)
*   **Routing**: React Router DOM (v7.13.1)
*   **State Management**: React Context API
*   **Styling**: TailwindCSS (v4.2.1)
*   **HTTP Client**: Axios (v1.13.6)
*   **UI Elements/Icons**: FontAwesome Free (v7.2.0)
*   **Validation & Forms**: Formik (v2.4.9) and Yup (v1.7.1)
*   **Toast Notifications**: React Hot Toast (v2.6.0)

## 3. Architecture & Project Structure

The project adopts a structured React architecture with clear separation of concerns, heavily relying on components and context-based state management. 

### Core Structure
`src/`
- **assets/**: Contains static assets like images, fonts, etc.
- **components/**: Reusable, modular UI components.
  - `Footer/`: Global footer.
  - `Layout/`: Primary wrapper layout that dynamically inserts the Header, children content, and Footer.
  - `Navbar/`: Global navigation area, likely dynamic based on the user's current session or role.
  - `ProtectedRoute/`: A wrapper component checking if a user has a valid authentication token before rendering its children (`<Layout>`). Redirects unauthenticated users to Login/Signup.
- **Contexts/**: Provides global state.
  - `UserContext.jsx`: Manages global user authentication state. Stores and monitors `userToken` and handles logout logic (`localStorage.removeItem("userToken")`, clearing `userRole`).
- **Hooks/**: Designed for reusable custom React hooks.
- **pages/**: Holds individual page/view structures mapped to different routes.
  - `Home/`: The landing interface.
  - `Login/` & `Signup/`: Authentication pages applying Formik & Yup validation.
  - `HrDashboard/`: The heart of HR operations. Contains expansive components indicating features like employee administration, role assignment.
  - `ManagerDashboard/`: A tailored view for department managers.
  - `EmployeeDashboard/`: Self-service portal for staff.
  - `HrRecruitment/`: Interfaces specifically dedicated to creating job vacancies and processing applicants.
  - `ApplicantDashboard/`: Public-facing view where job candidates can track their applications.
- **index.css**: Appends Tailwind directives and global styles.

## 4. Routing & Navigation Protocol

Routing is configured using `createBrowserRouter` via `react-router-dom` in `App.jsx`. Two major route clusters exist:

**1. Protected Routes (Authenticated Session Only)**
Wraps all internal components in `<ProtectedRoute>` and `<Layout>`.
*   `/HrDashboard`
*   `/ManagerDashboard` 
*   `/EmployeeDashboard`
*   `/HrRecruitment`
*   `/ApplicantDashboard`

**2. Public Routes**
Accessible without login, primarily for landing/onboarding components.
*   `/` (Home Index)
*   `/Login`
*   `/Signup`

## 5. Security & Authentication Flow

*   **Login**: When a user logs in via the `Login` page, a `userToken` and `userRole` are typically retrieved from the Backend API via Axios.
*   **Persistence**: These tokens are saved into the browser's `localStorage` to persist active sessions across page reloads.
*   **Context Passing**: The `UserProvider` initializes state by doing `localStorage.getItem("userToken")`. The token is spread throughout the app via React's `useContext`. 
*   **Restricting Access**: Whenever the browser accesses a protected route, `<ProtectedRoute>` acts as middleware. If `userToken` is undefined or null, it navigates the user back to the login page.
*   **Logout**: `logOut()` function destroys tokens from both state variables and `localStorage`.

## 6. Development Flow & Guidelines
*   **Styling**: Write Tailwind class strings directly inline with JSX components. Use vanilla CSS (`index.css`) strictly when custom animations or generic resets are required that Tailwind cannot naturally accomplish.
*   **Forms**: Any large forms (Signup, Applicant Registration) should use `Formik` to track values and `Yup` object schema to enforce validation rules. It ensures structured, type-safe error feedbacks rendering natively on the client.
*   **API Calling**: Encapsulate API routes using `axios`. Maintain consistency in HTTP responses catching (i.e. `.then()` or `try/catch` with async/await format) and display success/error popups utilizing `react-hot-toast`. 

```

# public\vite.svg

This is a file of the type: SVG Image

# README.md

```md
# HR Management System - Frontend Documentation

## 1. Project Overview
The **HR Management System** is a modern, single-page web application (SPA) built to stream-line Human Resources tasks, employee self-service functionalities, and the overall recruitment process. The application acts as the client-side interface that is consumed by various user roles across an organization.

## 2. Technology Stack & Dependencies

*   **Core Framework**: React (v18.3.1)
*   **Build Tool**: Vite (v5.4.10)
*   **Routing**: React Router DOM (v7.13.1)
*   **State Management**: React Context API
*   **Styling**: TailwindCSS (v4.2.1)
*   **HTTP Client**: Axios (v1.13.6)
*   **UI Elements/Icons**: FontAwesome Free (v7.2.0)
*   **Validation & Forms**: Formik (v2.4.9) and Yup (v1.7.1)
*   **Toast Notifications**: React Hot Toast (v2.6.0)

## 3. Architecture & Project Structure

The project adopts a structured React architecture with clear separation of concerns, heavily relying on components and context-based state management. 

### Core Structure
`src/`
- **assets/**: Contains static assets like images, fonts, etc.
- **components/**: Reusable, modular UI components.
  - `Footer/`: Global footer.
  - `Layout/`: Primary wrapper layout that dynamically inserts the Header, children content, and Footer.
  - `Navbar/`: Global navigation area, likely dynamic based on the user's current session or role.
  - `ProtectedRoute/`: A wrapper component checking if a user has a valid authentication token before rendering its children (`<Layout>`). Redirects unauthenticated users to Login/Signup.
- **Contexts/**: Provides global state.
  - `UserContext.jsx`: Manages global user authentication state. Stores and monitors `userToken` and handles logout logic (`localStorage.removeItem("userToken")`, clearing `userRole`).
- **Hooks/**: Designed for reusable custom React hooks.
- **pages/**: Holds individual page/view structures mapped to different routes.
  - `Home/`: The landing interface.
  - `Login/` & `Signup/`: Authentication pages applying Formik & Yup validation.
  - `HrDashboard/`: The heart of HR operations. Contains expansive components indicating features like employee administration, role assignment.
  - `ManagerDashboard/`: A tailored view for department managers.
  - `EmployeeDashboard/`: Self-service portal for staff.
  - `HrRecruitment/`: Interfaces specifically dedicated to creating job vacancies and processing applicants.
  - `ApplicantDashboard/`: Public-facing view where job candidates can track their applications.
- **index.css**: Appends Tailwind directives and global styles.

## 4. Routing & Navigation Protocol

Routing is configured using `createBrowserRouter` via `react-router-dom` in `App.jsx`. Two major route clusters exist:

**1. Protected Routes (Authenticated Session Only)**
Wraps all internal components in `<ProtectedRoute>` and `<Layout>`.
*   `/HrDashboard`
*   `/ManagerDashboard` 
*   `/EmployeeDashboard`
*   `/HrRecruitment`
*   `/ApplicantDashboard`

**2. Public Routes**
Accessible without login, primarily for landing/onboarding components.
*   `/` (Home Index)
*   `/Login`
*   `/Signup`

## 5. Security & Authentication Flow

*   **Login**: When a user logs in via the `Login` page, a `userToken` and `userRole` are typically retrieved from the Backend API via Axios.
*   **Persistence**: These tokens are saved into the browser's `localStorage` to persist active sessions across page reloads.
*   **Context Passing**: The `UserProvider` initializes state by doing `localStorage.getItem("userToken")`. The token is spread throughout the app via React's `useContext`. 
*   **Restricting Access**: Whenever the browser accesses a protected route, `<ProtectedRoute>` acts as middleware. If `userToken` is undefined or null, it navigates the user back to the login page.
*   **Logout**: `logOut()` function destroys tokens from both state variables and `localStorage`.

## 6. Development Flow & Guidelines
*   **Styling**: Write Tailwind class strings directly inline with JSX components. Use vanilla CSS (`index.css`) strictly when custom animations or generic resets are required that Tailwind cannot naturally accomplish.
*   **Forms**: Any large forms (Signup, Applicant Registration) should use `Formik` to track values and `Yup` object schema to enforce validation rules. It ensures structured, type-safe error feedbacks rendering natively on the client.
*   **API Calling**: Encapsulate API routes using `axios`. Maintain consistency in HTTP responses catching (i.e. `.then()` or `try/catch` with async/await format) and display success/error popups utilizing `react-hot-toast`. 

```

# src\App.jsx

```jsx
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


```

# src\assets\Images\hr_logo.png

This is a binary file of the type: Image

# src\components\Footer\Footer.jsx

```jsx
export default function Footer() {
    const year = new Date().getFullYear();

    return (
        <footer className="bg-blue-950 text-blue-200 mt-auto">
            <div className="container mx-auto px-4 py-6">

               
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-blue-800 pb-4 mb-4">
                    <div>
                        <h4 className="text-white font-bold text-sm">HR Management System</h4>
                        <p className="text-blue-400 text-xs mt-0.5">Streamlining HR operations efficiently.</p>
                    </div>

                    <div className="flex gap-4 text-sm">
                        <span className="flex items-center gap-1.5 text-blue-300">
                            <i className="fa-solid fa-shield-halved text-blue-400"></i>
                            Secure & Reliable
                        </span>
                        <span className="flex items-center gap-1.5 text-blue-300">
                            <i className="fa-solid fa-database text-blue-400"></i>
                            Data Protected
                        </span>
                        <span className="flex items-center gap-1.5 text-blue-300">
                            <i className="fa-solid fa-clock text-blue-400"></i>
                            Always Available
                        </span>
                    </div>
                </div>

                
                <p className="text-center text-xs text-blue-400">
                    © {year} HR Management System. All Rights Reserved.
                </p>
            </div>
        </footer>
    );
}

```

# src\components\Layout\Layout.jsx

```jsx
import { Outlet } from 'react-router-dom'
import Navbar from '../Navbar/Navbar'
import Footer from '../Footer/Footer'

export default function Layout() {
  return (
    <>
      <Navbar/>
      <div className="container py-12">
        <Outlet></Outlet>
      </div>
      <Footer/>
    </>
  )
}

```

# src\components\Navbar\Navbar.jsx

```jsx
import { Link, NavLink, useNavigate } from "react-router-dom";
import HrLogo from "../../assets/Images/hr_logo.png";
import { useContext } from "react";
import { UserContext } from "../../Contexts/UserContext";

export default function Navbar() {
    const { userToken, logOut } = useContext(UserContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logOut();
        navigate("/");
    };

    return (
        <nav className="bg-blue-950 shadow-lg">
            <div className="container mx-auto px-4 py-3 flex justify-between items-center">

                
                <Link to="/" className="flex items-center gap-2 group">
                    <img src={HrLogo} alt="HR Logo" className="w-10 h-auto" />
                    <div>
                        <h3 className="font-bold text-white text-base leading-tight">HR Management</h3>
                        <p className="text-blue-300 text-xs leading-tight">System</p>
                    </div>
                </Link>

              
                <ul className="flex gap-x-2 items-center">
                    {!userToken && (
                        <>
                            <li>
                                <NavLink
                                    to="/Signup"
                                    className={({ isActive }) =>
                                        `px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                                            isActive
                                                ? "bg-white text-blue-950"
                                                : "text-blue-100 hover:bg-blue-800"
                                        }`
                                    }
                                >
                                    <i className="fa-solid fa-user-plus mr-1.5"></i>
                                    Sign Up
                                </NavLink>
                            </li>
                            <li>
                                <NavLink
                                    to="/Login"
                                    className={({ isActive }) =>
                                        `px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                                            isActive
                                                ? "bg-white text-blue-950"
                                                : "text-blue-100 hover:bg-blue-800"
                                        }`
                                    }
                                >
                                    <i className="fa-solid fa-right-to-bracket mr-1.5"></i>
                                    Login
                                </NavLink>
                            </li>
                        </>
                    )}

                    {userToken && (
                        <li>
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-blue-100 hover:bg-red-600 hover:text-white transition-all"
                            >
                                <i className="fa-solid fa-arrow-right-from-bracket"></i>
                                Logout
                            </button>
                        </li>
                    )}
                </ul>
            </div>
        </nav>
    );
}
```

# src\components\ProtectedRoute\ProtectedRoute.jsx

```jsx
import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { UserContext } from "../../Contexts/UserContext";

export default function ProtectedRoute({ children }) {
    const { userToken } = useContext(UserContext);

    if (userToken) {
        return children;
    } else {
        return <Navigate to="/login" />;
    }
}
```

# src\Contexts\UserContext.jsx

```jsx
import { createContext, useState } from "react";

export const UserContext = createContext(null);

export default function UserProvider({ children }) {
    const [userToken, setUserToken] = useState(localStorage.getItem("userToken"));

    function logOut() {
        setUserToken(null);
        localStorage.removeItem("userToken");
        localStorage.removeItem("userRole");
    }

    return (
        <UserContext.Provider value={{ userToken, setUserToken, logOut }}>
            {children}
        </UserContext.Provider>
    );
}
```

# src\index.css

```css
@import "tailwindcss";

```

# src\main.jsx

```jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "@fortawesome/fontawesome-free/css/all.min.css"
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

# src\pages\ApplicantDashboard\ApplicantDashboard.jsx

```jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function ApplicantDashboard() {
    const [activeTab, setActiveTab] = useState('vacancies');
    const [jobs, setJobs] = useState([]);
    const [myApplications, setMyApplications] = useState([]);
    const [loading, setLoading] = useState(false);
    
    // Application Modal State
    const [applyModalOpen, setApplyModalOpen] = useState(false);
    const [selectedJob, setSelectedJob] = useState(null);
    const [applicantData, setApplicantData] = useState(null);

    const token = localStorage.getItem("userToken");
    const userEmail = localStorage.getItem("userEmail") || "";

    const userEmailRef = userEmail;

    // Fetch Open Jobs
    const fetchJobs = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/public/jobs');
            setJobs(res.data);
        } catch (error) {
            toast.error("Failed to load job vacancies");
        } finally {
            setLoading(false);
        }
    };

    // Fetch My Applications
    const fetchMyApplications = async () => {
        if (!userEmail) return;
        setLoading(true);
        try {
            const res = await axios.get(`/api/public/applicant/${userEmail}/applications`);
            setMyApplications(res.data);
        } catch (error) {
            toast.error("Failed to load your applications");
        } finally {
            setLoading(false);
        }
    };

    // Fetch Applicant Data
    const fetchApplicantData = async () => {
        if (!userEmail) return;
        try {
            const res = await axios.get(`/api/public/applicant/${userEmail}/details`);
            setApplicantData(res.data);
        } catch (error) {
            console.error("Failed to fetch applicant data");
        }
    };

    useEffect(() => {
        if (userEmail) {
            fetchApplicantData();
        }
    }, [userEmail]);

    useEffect(() => {
        if (activeTab === 'vacancies') {
            fetchJobs();
        } else {
            fetchMyApplications();
        }
    }, [activeTab]);

    const openApplyModal = (job) => {
        setSelectedJob(job);
        setApplyModalOpen(true);
    };

    const handleApply = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        formData.append('JobID', selectedJob.jobID);
        
        const loadingToast = toast.loading("Submitting application...");
        try {
            await axios.post('/api/public/jobs/apply', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                   // 'Authorization': `Bearer ${token}` // Endpoint is AllowAnonymous but we can pass token
                }
            });
            toast.success("Application submitted successfully!");
            setApplyModalOpen(false);
            // Always fetch to ensure the "Already Applied" button states update immediately
            fetchMyApplications();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to submit application");
        } finally {
            toast.dismiss(loadingToast);
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <header className="flex justify-between items-center mb-8 bg-white p-6 rounded-xl shadow-sm border">
                    <h1 className="text-2xl font-bold text-blue-950">Applicant Dashboard</h1>
                    <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                        <button
                            onClick={() => setActiveTab('vacancies')}
                            className={`px-4 py-2 rounded-md font-medium transition ${activeTab === 'vacancies' ? 'bg-blue-950 text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}
                        >
                            Open Vacancies
                        </button>
                        <button
                            onClick={() => setActiveTab('applications')}
                            className={`px-4 py-2 rounded-md font-medium transition ${activeTab === 'applications' ? 'bg-blue-950 text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}
                        >
                            My Applications
                        </button>
                    </div>
                </header>

                {loading ? (
                    <div className="text-center py-20 font-bold animate-pulse text-blue-950">Loading...</div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border p-6">
                        {activeTab === 'vacancies' ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {jobs.map(job => {
                                    const hasApplied = myApplications.some(app => app.jobID === job.jobID);
                                    return (
                                    <div key={job.jobID} className="border rounded-xl p-5 hover:shadow-md transition bg-gray-50 flex flex-col justify-between">
                                        <div>
                                            <h3 className="font-bold text-xl text-blue-950 mb-2">{job.title}</h3>
                                            <p className="text-blue-600 font-semibold mb-2">{job.department?.departmentName || `Dept #${job.departmentID}`}</p>
                                            <p className="text-gray-600 text-sm mb-4 line-clamp-3">{job.description}</p>
                                            <div className="flex flex-wrap gap-2 mb-4">
                                                <span className="bg-white border text-xs px-2 py-1 rounded font-mono text-gray-500">
                                                    Status: {job.status}
                                                </span>
                                                <span className="bg-white border text-xs px-2 py-1 rounded font-mono text-gray-500">
                                                    Deadline: {new Date(job.applicationEndDate).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>
                                        <button 
                                            disabled={hasApplied || job.status === "Closed"}
                                            onClick={() => openApplyModal(job)}
                                            className={`w-full py-2 rounded-lg font-bold transition active:scale-95 ${hasApplied || job.status === "Closed" ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-blue-950 text-white hover:bg-blue-900'}`}
                                        >
                                            {hasApplied ? "Already Applied" : job.status === "Closed" ? "Closed" : "Apply Now"}
                                        </button>
                                    </div>
                                    )
                                })}
                                {jobs.length === 0 && (
                                    <div className="col-span-full py-10 text-center text-gray-400">
                                        No open job vacancies at the moment.
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-gray-50 border-b">
                                        <tr>
                                            <th className="p-4 font-bold text-sm">Job Title</th>
                                            <th className="p-4 font-bold text-sm">Applied Date</th>
                                            <th className="p-4 font-bold text-sm">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {myApplications.map(app => (
                                            <tr key={app.applicationID} className="border-b hover:bg-gray-50 transition">
                                                <td className="p-4 font-bold text-blue-950">
                                                    {app.jobVacancy?.title || `Job #${app.jobID}`}
                                                </td>
                                                <td className="p-4 text-sm text-gray-600">
                                                    {new Date(app.applicationDate).toLocaleDateString()}
                                                </td>
                                                <td className="p-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                        app.status === 'Accepted' ? 'bg-green-100 text-green-700' :
                                                        app.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                                        'bg-amber-100 text-amber-700'
                                                    }`}>
                                                        {app.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                        {myApplications.length === 0 && (
                                            <tr>
                                                <td colSpan="3" className="p-10 text-center text-gray-400">
                                                    You haven't applied to any jobs yet.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Apply Modal */}
            {applyModalOpen && selectedJob && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 my-8">
                        <div className="flex justify-between items-center mb-6 border-b pb-4">
                            <h2 className="text-xl font-bold text-blue-950">
                                Apply for {selectedJob.title}
                            </h2>
                            <button
                                onClick={() => setApplyModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600 text-3xl font-bold leading-none"
                            >
                                &times;
                            </button>
                        </div>
                        
                        <form onSubmit={handleApply} className="flex flex-col gap-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1">
                                    <label className="text-sm font-semibold text-blue-950">First Name <span className="text-red-500">*</span></label>
                                    <input name="FirstName" defaultValue={applicantData?.firstName || ''} className="border p-2 rounded outline-none focus:ring-1 ring-blue-500" required />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-sm font-semibold text-blue-950">Last Name <span className="text-red-500">*</span></label>
                                    <input name="LastName" defaultValue={applicantData?.lastName || ''} className="border p-2 rounded outline-none focus:ring-1 ring-blue-500" required />
                                </div>
                            </div>
                            
                            <div className="flex flex-col gap-1">
                                <label className="text-sm font-semibold text-blue-950">Email <span className="text-red-500">*</span></label>
                                <input name="Email" type="email" defaultValue={applicantData?.email || userEmailRef} className="border p-2 rounded outline-none focus:ring-1 ring-blue-500 bg-gray-50" required readOnly={!!userEmailRef} />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-sm font-semibold text-blue-950">Phone</label>
                                <input name="Phone" defaultValue={applicantData?.phone || ''} className="border p-2 rounded outline-none focus:ring-1 ring-blue-500" />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-sm font-semibold text-blue-950">Skills</label>
                                <input name="Skills" defaultValue={applicantData?.skills || ''} className="border p-2 rounded outline-none focus:ring-1 ring-blue-500" placeholder="e.g. React, C#" />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-sm font-semibold text-blue-950">Education</label>
                                <input name="Education" defaultValue={applicantData?.education || ''} className="border p-2 rounded outline-none focus:ring-1 ring-blue-500" />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-sm font-semibold text-blue-950">Years of Experience</label>
                                <input name="ExperienceYears" defaultValue={applicantData?.experienceYears || ''} type="number" className="border p-2 rounded outline-none focus:ring-1 ring-blue-500" />
                            </div>

                            <div className="flex flex-col gap-1 mt-2">
                                <label className="text-sm font-semibold text-blue-950 border-t pt-4">Upload CV (PDF/Word) {applicantData?.cV_File ? <span className="text-gray-500 text-xs font-normal ml-2">(Optional - you already have a CV uploaded)</span> : <span className="text-red-500">*</span>}</label>
                                <input name="CvFile" type="file" accept=".pdf,.doc,.docx" className="border p-2 rounded file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" required={!applicantData?.cV_File} />
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-blue-950 text-white py-3 rounded-lg font-bold hover:bg-blue-900 transition active:scale-95 mt-4"
                            >
                                Submit Application
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

```

# src\pages\EmployeeDashboard\EmployeeDashboard.jsx

```jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function EmployeeDashboard() {
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(false);

    // Data States
    const [personalInfo, setPersonalInfo] = useState(null);
    const [compensation, setCompensation] = useState(null);
    const [myTasks, setMyTasks] = useState([]);
    const [myRequests, setMyRequests] = useState([]);

    const token = localStorage.getItem("userToken");
    const axiosConfig = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const [infoRes, compRes, tasksRes, reqRes] = await Promise.all([
                axios.get('/api/profile/personal-info', axiosConfig).catch(() => ({ data: null })),
                axios.get('/api/profile/compensation', axiosConfig).catch(() => ({ data: null })),
                axios.get('/api/tasks', axiosConfig).catch(() => ({ data: [] })),
                axios.get('/api/self-service/my-requests', axiosConfig).catch(() => ({ data: [] }))
            ]);
            setPersonalInfo(infoRes.data);
            setCompensation(compRes.data);
            setMyTasks(tasksRes.data);
            setMyRequests(reqRes.data);
        } catch (error) {
            toast.error("Failed to load dashboard data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchData();
    }, [token]);

    // ==== TASK SUMBISSION ====
    const handleSubmitTask = async (taskId) => {
        const loadingToastId = toast.loading("Submitting task...");
        try {
            await axios.put(`/api/tasks/${taskId}/submit`, {}, axiosConfig);
            toast.success("Task marked as submitted!");
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to submit task");
        } finally {
            toast.dismiss(loadingToastId);
        }
    };

    // ==== REQUEST CREATION ====
    const handleCreateRequest = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = {
            requestType: formData.get('requestType'),
            description: formData.get('description'),
            requestedAmount: formData.get('requestedAmount') ? parseFloat(formData.get('requestedAmount')) : null,
            startDate: formData.get('startDate') || null,
            endDate: formData.get('endDate') || null,
            attachmentUrl: null
        };

        try {
            await axios.post('/api/self-service', data, axiosConfig);
            toast.success("Request submitted successfully!");
            e.target.reset();
            fetchData(); 
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to submit request.");
        }
    };

    return (
        <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header */}
                <header className="bg-white/80 backdrop-blur-md rounded-2xl p-6 flex flex-col md:flex-row justify-between items-center shadow-sm border border-gray-100">
                    <div>
                        <h1 className="text-3xl font-extrabold text-blue-950 tracking-tight">Employee Dashboard</h1>
                        <p className="text-gray-500 mt-1">View your profile, complete tasks, and submit self-service requests</p>
                    </div>
                    <div className="flex bg-gray-100 p-1.5 rounded-xl mt-4 md:mt-0 shadow-inner">
                        {['overview', 'tasks', 'requests'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-6 py-2.5 rounded-lg font-bold text-sm capitalize transition-all duration-300 ${
                                    activeTab === tab 
                                    ? 'bg-blue-950 text-white shadow-md' 
                                    : 'text-gray-600 hover:bg-gray-200'
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </header>

                {loading ? (
                    <div className="flex items-center justify-center p-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-950"></div>
                    </div>
                ) : (
                    <>
                        {/* OVERVIEW TAB */}
                        {activeTab === 'overview' && personalInfo && compensation && (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in-up">
                                {/* Profile Card */}
                                <div className="bg-white lg:col-span-1 rounded-2xl p-6 shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-lg transition">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform duration-500"></div>
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="w-16 h-16 bg-gradient-to-tr from-blue-900 to-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-md">
                                            {personalInfo.firstName?.charAt(0)}{personalInfo.lastName?.charAt(0)}
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold text-gray-800">{personalInfo.firstName} {personalInfo.lastName}</h2>
                                            <p className="text-blue-600 font-medium text-sm">{compensation.jobTitle}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center bg-gray-50 p-3 rounded-xl">
                                            <span className="text-gray-500 text-sm"><i className="fa-solid fa-envelope mr-2"></i>Email</span>
                                            <span className="font-semibold text-gray-800 text-sm">{personalInfo.email}</span>
                                        </div>
                                        <div className="flex justify-between items-center bg-gray-50 p-3 rounded-xl">
                                            <span className="text-gray-500 text-sm"><i className="fa-solid fa-phone mr-2"></i>Phone</span>
                                            <span className="font-semibold text-gray-800 text-sm">{personalInfo.phone || 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between items-center bg-gray-50 p-3 rounded-xl">
                                            <span className="text-gray-500 text-sm"><i className="fa-solid fa-building mr-2"></i>Status</span>
                                            <span className="font-semibold text-green-600 bg-green-50 px-2 py-1 rounded text-xs">{compensation.status}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Quick Stats */}
                                <div className="lg:col-span-2 grid grid-cols-2 gap-6">
                                    <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-2xl p-6 text-white shadow-md flex justify-between items-center hover:shadow-lg transition transform hover:-translate-y-1">
                                        <div>
                                            <p className="text-emerald-100 font-medium">Pending Tasks</p>
                                            <h3 className="text-4xl font-black mt-2">{myTasks.filter(t => t.status === 'Pending').length}</h3>
                                        </div>
                                        <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center text-2xl backdrop-blur-sm">
                                            <i className="fa-solid fa-list-check"></i>
                                        </div>
                                    </div>
                                    <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-md lg:col-span-1 flex items-center justify-between hover:shadow-lg transition transform hover:-translate-y-1">
                                         <div>
                                            <p className="text-orange-100 font-medium text-lg">Your Current Salary</p>
                                            <h3 className="text-3xl font-black mt-1">${compensation.salary?.toLocaleString() || '0.00'}</h3>
                                         </div>
                                         <div className="text-5xl opacity-50"><i className="fa-solid fa-sack-dollar"></i></div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TASKS TAB */}
                        {activeTab === 'tasks' && (
                            <div className="animate-fade-in-up">
                                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                    <h3 className="text-xl font-bold text-blue-950 mb-6 flex items-center gap-2">
                                        <i className="fa-solid fa-bars-progress text-blue-600"></i> My Assigned Tasks
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {myTasks.length === 0 ? (
                                            <div className="col-span-full text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                                <i className="fa-solid fa-clipboard-list text-4xl text-gray-300 mb-2"></i>
                                                <p className="text-gray-500 font-medium">No tasks assigned to you right now.</p>
                                            </div>
                                        ) : (
                                            myTasks.map(task => (
                                                <div key={task.taskID} className="bg-white border rounded-xl p-5 hover:shadow-lg transition flex flex-col h-full">
                                                    <div className="flex justify-between items-start mb-3">
                                                        <h4 className="font-bold text-blue-950 text-lg">{task.taskName}</h4>
                                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                            task.status === 'Submitted' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                                                        }`}>
                                                            {task.status}
                                                        </span>
                                                    </div>
                                                    <p className="text-gray-600 text-sm mt-3 flex-grow">{task.description}</p>
                                                    <div className="mt-5 pt-4 border-t border-gray-100 space-y-3">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-xs text-gray-400 font-medium tracking-wide"><i className="fa-regular fa-calendar mr-1"></i> Assigned {new Date(task.createdAt).toLocaleDateString()}</span>
                                                        </div>
                                                        {task.status === 'Pending' ? (
                                                            <button 
                                                                onClick={() => handleSubmitTask(task.taskID)}
                                                                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2.5 rounded-lg active:scale-95 transition flex items-center justify-center gap-2 text-sm"
                                                            >
                                                                <i className="fa-solid fa-check"></i> Mark as Done
                                                            </button>
                                                        ) : (
                                                            <div className="w-full bg-green-50 text-green-700 border border-green-200 font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 text-sm">
                                                                <i className="fa-solid fa-check-double text-green-500"></i> Submitted {new Date(task.submittedAt).toLocaleDateString()}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* REQUESTS TAB */}
                        {activeTab === 'requests' && (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in-up">
                                <div className="lg:col-span-1">
                                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-6">
                                        <h3 className="text-lg font-bold text-blue-950 mb-4 flex items-center gap-2">
                                            <i className="fa-solid fa-paper-plane text-blue-600"></i> New Request
                                        </h3>
                                        <form onSubmit={handleCreateRequest} className="flex flex-col gap-4">
                                            <div>
                                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Type</label>
                                                <select name="requestType" required className="w-full mt-1 border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-gray-50 focus:bg-white text-sm">
                                                    <option value="Vacation">Vacation</option>
                                                    <option value="Cash Loan">Cash Loan</option>
                                                    <option value="Cash Advance">Cash Advance</option>
                                                    <option value="Late Attendance">Late Attendance</option>
                                                    <option value="Mission">Mission</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Description / Reason</label>
                                                <textarea name="description" required rows="2" className="w-full mt-1 border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-gray-50 focus:bg-white text-sm"></textarea>
                                            </div>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div>
                                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Start Date</label>
                                                    <input type="date" name="startDate" className="w-full mt-1 border border-gray-200 p-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-blue-500" />
                                                </div>
                                                <div>
                                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">End Date</label>
                                                    <input type="date" name="endDate" className="w-full mt-1 border border-gray-200 p-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-blue-500" />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Amount (If Loan)</label>
                                                <input type="number" name="requestedAmount" step="0.01" className="w-full mt-1 border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-gray-50 focus:bg-white text-sm" placeholder="e.g. 500.00" />
                                            </div>
                                            
                                            <button type="submit" className="mt-2 w-full bg-blue-950 text-white font-bold py-3 rounded-lg shadow hover:bg-blue-900 active:scale-95 transition">
                                                Submit Request
                                            </button>
                                        </form>
                                    </div>
                                </div>

                                <div className="lg:col-span-2">
                                     <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 h-full">
                                        <h3 className="text-lg font-bold text-blue-950 mb-4 flex items-center gap-2">
                                            <i className="fa-solid fa-clock-rotate-left text-blue-600"></i> My Requests History
                                        </h3>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left border-collapse">
                                                <thead>
                                                    <tr className="bg-gray-50 border-b">
                                                        <th className="p-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Type</th>
                                                        <th className="p-3 text-xs font-bold text-gray-500 uppercase tracking-wider hidden md:table-cell">Dates</th>
                                                        <th className="p-3 text-xs font-bold text-gray-500 uppercase tracking-wider hidden sm:table-cell">Amount</th>
                                                        <th className="p-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                                        <th className="p-3 text-xs font-bold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Submitted</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-100">
                                                    {myRequests.map(req => (
                                                        <tr key={req.requestID} className="hover:bg-gray-50/50 transition">
                                                            <td className="p-3">
                                                                <div className="font-bold text-blue-950 text-sm">{req.requestType}</div>
                                                                <div className="text-xs text-gray-500 truncate max-w-[120px]" title={req.description}>{req.description}</div>
                                                            </td>
                                                            <td className="p-3 text-sm text-gray-600 hidden md:table-cell whitespace-nowrap">
                                                                {req.startDate ? new Date(req.startDate).toLocaleDateString() : '-'} 
                                                                {req.endDate ? ` to ${new Date(req.endDate).toLocaleDateString()}` : ''}
                                                            </td>
                                                            <td className="p-3 font-medium text-sm text-gray-700 hidden sm:table-cell">
                                                                {req.requestedAmount ? `$${req.requestedAmount.toLocaleString()}` : '-'}
                                                            </td>
                                                            <td className="p-3">
                                                                <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                                                                    req.status === 'Approved' ? 'bg-green-100 text-green-700 border border-green-200' :
                                                                    req.status === 'Rejected' ? 'bg-red-100 text-red-700 border border-red-200' :
                                                                    'bg-amber-100 text-amber-700 border border-amber-200'
                                                                }`}>
                                                                    {req.status}
                                                                </span>
                                                            </td>
                                                            <td className="p-3 text-xs text-gray-400 hidden lg:table-cell">
                                                                {new Date(req.createdAt).toLocaleDateString()}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                            {myRequests.length === 0 && (
                                                <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-200 mt-4">
                                                    <i className="fa-solid fa-folder-open text-4xl text-gray-300 mb-2"></i>
                                                    <p className="text-gray-500 font-medium">You haven't submitted any requests yet.</p>
                                                </div>
                                            )}
                                        </div>
                                     </div>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

```

# src\pages\Home\Home.jsx

```jsx
import { useNavigate } from 'react-router-dom';

export default function Home() {
    const navigate = useNavigate();

    return (
        <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4">
            <h1 className="text-5xl font-bold text-blue-950 mb-4">
                Welcome To HR Management System
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl">
                The complete solution for managing applicants, employees, and HR operations efficiently.
                Please sign in to access your portal or create <br /> a new account if you are an applicant.
            </p>

            <div className="flex gap-4">
                <button
                    onClick={() => navigate('/Login')}
                    className="bg-blue-950 text-white px-8 py-3 rounded-lg font-bold hover:bg-blue-900 transition-all shadow-lg shadow-blue-900/20"
                >
                    Login to Portal
                </button>
                <button
                    onClick={() => navigate('/Signup')}
                    className="border-2 border-blue-950 text-blue-950 px-8 py-3 rounded-lg font-bold hover:bg-blue-50 transition-all"
                >
                    Register as Applicant
                </button>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
                <div className="p-6 border rounded-xl bg-white shadow-sm">
                    <i className="fa-solid fa-user-tie text-3xl text-blue-900 mb-3"></i>
                    <h3 className="font-bold text-lg">For Admins</h3>
                    <p className="text-gray-500 text-sm">Manage jobs, review applicants, and generate reports.</p>
                </div>
                <div className="p-6 border rounded-xl bg-white shadow-sm">
                    <i className="fa-solid fa-file-invoice text-3xl text-blue-900 mb-3"></i>
                    <h3 className="font-bold text-lg">For Applicants</h3>
                    <p className="text-gray-500 text-sm">Apply for roles and track your application status.</p>
                </div>
                <div className="p-6 border rounded-xl bg-white shadow-sm">
                    <i className="fa-solid fa-users text-3xl text-blue-900 mb-3"></i>
                    <h3 className="font-bold text-lg">For Employees</h3>
                    <p className="text-gray-500 text-sm">Access internal tasks and HR services.</p>
                </div>
            </div>
        </div>
    );
}

```

# src\pages\HrDashboard\HrDashboard.jsx

```jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import HrRecruitment from '../HrRecruitment/HrRecruitment';
import HrRankCandidates from '../HrRecruitment/HrRankCandidates';
import HrDashboardOverview from './HrDashboardOverview';

// Helper: safely extract a string from a field that might be an object or primitive
function safeStr(val) {
    if (val === null || val === undefined) return "";
    if (typeof val === 'object') return val.departmentName || val.firstName || val.name || "";
    return String(val);
}

function formatAIValue(val) {
    if (val === null || val === undefined || val === 'null' || val === 'string' || val === '0') {
        if (String(val) === '0' && typeof val !== 'number') {} // Allow 0 if it's a number, but usually raw models return string '0' or num 0. Let's just handle exact 'null' or 'string'.
    }
    
    if (val === null || val === undefined || val === 'null' || val === 'string' || val === '') return <span className="text-gray-400 italic">N/A</span>;
    
    const strVal = String(val);
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(strVal)) {
        return <span className="whitespace-nowrap">{new Date(strVal).toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>;
    }
    return strVal;
}

export default function HrDashboard() {
    const [activeTab, setActiveTab] = useState('overview');
    const [departments, setDepartments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [applicants, setApplicants] = useState([]);
    const [pendingRequests, setPendingRequests] = useState([]);
    const [loading, setLoading] = useState(false);
    
    // Filter States
    const [deptSearch, setDeptSearch] = useState("");
    const [empSearch, setEmpSearch] = useState("");
    const [applicantStatusFilter, setApplicantStatusFilter] = useState("All");

    // Edit Department Modal State
    const [editDeptModal, setEditDeptModal] = useState(false);
    const [editingDept, setEditingDept] = useState(null);

    // Filter states are declared above
    const filteredDepartments = departments.filter(d => 
        (d.departmentName && d.departmentName.toLowerCase().includes(deptSearch.toLowerCase())) || 
        (d.description && d.description.toLowerCase().includes(deptSearch.toLowerCase()))
    );

    const filteredEmployees = employees.filter(e => 
        (`${e.firstName} ${e.lastName}`.toLowerCase().includes(empSearch.toLowerCase())) || 
        (e.email && e.email.toLowerCase().includes(empSearch.toLowerCase()))
    );

    const processedApplicants = applicants.map(app => {
        let overallStatus = 'Not Applied Yet';
        if (app.jobApplications && app.jobApplications.length > 0) {
            if (app.jobApplications.some(a => a.status === 'Approved' || a.status === 'Accepted')) {
                overallStatus = 'Approved';
            } else if (app.jobApplications.every(a => a.status === 'Rejected')) {
                overallStatus = 'Rejected';
            } else {
                overallStatus = 'Pending';
            }
        }
        return { ...app, overallStatus };
    }).filter(app => {
        if (applicantStatusFilter === "All") return true;
        return app.overallStatus === applicantStatusFilter;
    });

    // Edit Employee Modal State
    const [editEmpModal, setEditEmpModal] = useState(false);
    const [editingEmp, setEditingEmp] = useState(null);

    // View CV Modal State
    const [viewCvModal, setViewCvModal] = useState(null);

    // AI Report State
    const [reportQuery, setReportQuery] = useState("");
    const [reportResult, setReportResult] = useState(null);
    const [reportLoading, setReportLoading] = useState(false);
    const [lastQuery, setLastQuery] = useState("");
    const [feedbackStatus, setFeedbackStatus] = useState(null);
    const [feedbackComment, setFeedbackComment] = useState("");

    const token = localStorage.getItem("userToken");
    const axiosConfig = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    };

    // ====================== FETCH ======================
    const fetchData = async () => {
        setLoading(true);
        try {
            const [deptRes, empRes, appRes, reqRes] = await Promise.all([
                axios.get(`/api/hr/departments`, axiosConfig).catch(() => ({ data: [] })),
                axios.get(`/api/hr/employees`, axiosConfig).catch(() => ({ data: [] })),
                axios.get(`/api/hr/recruitment/applicants`, axiosConfig).catch(() => ({ data: [] })),
                axios.get(`/api/self-service/pending`, axiosConfig).catch(() => ({ data: [] }))
            ]);
            setDepartments(deptRes.data);
            setEmployees(empRes.data);
            setApplicants(appRes.data);
            setPendingRequests(reqRes.data);
        } catch (error) {
            toast.error("Failed to load data from server");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { if (token) fetchData(); }, []);

    // ====================== AI REPORT ======================
    const handleAskReport = async () => {
        if (!reportQuery.trim()) return;
        setReportLoading(true);
        setReportResult(null);
        setFeedbackStatus(null);
        setFeedbackComment("");
        setLastQuery(reportQuery);
        try {
            const res = await axios.post("/api/ai/ask", { user_text: reportQuery }, axiosConfig);
            setReportResult(res.data);
            if (res.data.executionError) {
                toast.error(res.data.executionError);
            } else {
                toast.success("Report generated successfully!");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to generate report.");
        } finally {
            setReportLoading(false);
        }
    };

    const handleFeedback = async (isCorrect) => {
        if (!reportResult || !reportResult.aiMetadata) return;
        const feedbackPayload = {
            template_id: reportResult.aiMetadata.template_id || reportResult.aiMetadata.templateId,
            user_phrase: lastQuery,
            is_correct: isCorrect,
            matched_sql: reportResult.aiMetadata.matched_sql || reportResult.aiMetadata.matchedSql,
            extracted_params: reportResult.aiMetadata.extracted_params || reportResult.aiMetadata.extractedParams,
            user_comment: isCorrect ? "" : feedbackComment
        };

        const loadingToastId = toast.loading("Submitting feedback...");
        try {
            const res = await axios.post("/api/ai/feedback", feedbackPayload, axiosConfig);
            toast.success("Feedback submitted! " + (res.data.aiMetadata?.message || ""));
            setFeedbackStatus(isCorrect ? "true" : "false");
            
            if (!isCorrect && res.data.aiMetadata) {
                 if (res.data.aiMetadata.analysis) {
                     toast.success("AI analyzed the issue and updated the results.");
                 }
                 setReportResult(prev => ({
                     ...prev,
                     data: res.data.data && res.data.data.length > 0 ? res.data.data : prev.data,
                     aiMetadata: {
                        ...prev.aiMetadata,
                        ...res.data.aiMetadata
                     }
                 }));
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to submit feedback.");
        } finally {
            toast.dismiss(loadingToastId);
        }
    };

    // ====================== SELF SERVICE OPERATIONS ======================
    const handleProcessRequest = async (id, statusStr) => {
        const loadingToastId = toast.loading(`Processing request...`);
        try {
            await axios.put(`/api/self-service/${id}/process`, { status: statusStr }, axiosConfig);
            toast.success(`Request ${statusStr} successfully!`);
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to ${statusStr} request.`);
        } finally {
            toast.dismiss(loadingToastId);
        }
    };

    // ====================== DEPARTMENT OPERATIONS ======================

    const handleAddDepartment = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const managerIdValue = formData.get('managerId');

        const data = {
            departmentName: formData.get('name'),
            description: formData.get('description') || "",
            managerEmployeeId: managerIdValue ? parseInt(managerIdValue) : null
        };

        try {
            await axios.post(`/api/hr/departments`, data, axiosConfig);
            toast.success("Department added successfully!");
            e.target.reset();
            fetchData();
        } catch (error) {
            const msg = error.response?.data?.message || "Error adding department";
            toast.error(msg);
        }
    };

    const deleteDepartment = (id) => {
        toast((t) => (
            <div className="flex flex-col gap-2">
                <p className="font-bold text-sm">Delete this department?</p>
                <p className="text-xs text-gray-500">This action cannot be undone.</p>
                <div className="flex gap-2 mt-1">
                    <button
                        onClick={async () => {
                            toast.dismiss(t.id);
                            try {
                                await axios.delete(`/api/hr/departments/${id}`, axiosConfig);
                                toast.success("Department deleted successfully");
                                fetchData();
                            } catch (error) {
                                const msg = error.response?.data?.message || "Delete failed. This department may have employees.";
                                toast.error(msg);
                            }
                        }}
                        className="bg-red-600 text-white px-3 py-1 rounded text-xs font-bold hover:bg-red-700 transition"
                    >
                        Yes, Delete
                    </button>
                    <button
                        onClick={() => toast.dismiss(t.id)}
                        className="bg-gray-200 text-gray-800 px-3 py-1 rounded text-xs font-bold hover:bg-gray-300 transition"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        ), { duration: 10000 });
    };

    const openEditDept = async (dept) => {
        const loadingToastId = toast.loading("Fetching department details...");
        try {
            const res = await axios.get(`/api/hr/departments/${dept.departmentID}`, axiosConfig);
            const freshDept = res.data;
            
            setEditingDept({
                id: freshDept.departmentID,
                departmentName: freshDept.departmentName,
                description: freshDept.description || ""
            });
            setEditDeptModal(true);
        } catch (error) {
            toast.error("Failed to load department details.");
        } finally {
            toast.dismiss(loadingToastId);
        }
    };

    const handleEditDepartment = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = {
            departmentName: formData.get('departmentName'),
            description: formData.get('description') || ""
        };

        try {
            await axios.put(`/api/hr/departments/${editingDept.id}`, data, axiosConfig);
            toast.success("Department updated successfully!");
            setEditDeptModal(false);
            setEditingDept(null);
            fetchData();
        } catch (error) {
            const msg = error.response?.data?.message || "Error updating department";
            toast.error(msg);
        }
    };

    // ====================== EMPLOYEE OPERATIONS ======================

    const handleAddUser = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);

        const password = formData.get('password');
        if (password.length < 8) return toast.error("Password must be at least 8 characters long.");
        if (!/[A-Z]/.test(password)) return toast.error("Password must contain at least one uppercase letter.");
        if (!/[a-z]/.test(password)) return toast.error("Password must contain at least one lowercase letter.");
        if (!/[0-9]/.test(password)) return toast.error("Password must contain at least one number.");
        if (!/[^a-zA-Z0-9]/.test(password)) return toast.error("Password must contain at least one special character.");

        const deptIdRaw = formData.get('deptId');
        const managerIdRaw = formData.get('managerId');

        const data = {
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            address: formData.get('address'),
            gender: formData.get('gender'),
            dateOfBirth: new Date(formData.get('dateOfBirth')).toISOString(),
            jobTitle: formData.get('jobTitle'),
            salary: parseFloat(formData.get('salary')),
            hireDate: new Date(formData.get('hireDate')).toISOString(),
            status: formData.get('status'),
            managerId: managerIdRaw && managerIdRaw !== "" ? parseInt(managerIdRaw) : null,
            departmentId: deptIdRaw && deptIdRaw !== "" ? parseInt(deptIdRaw) : null,
            password: password
        };

        const role = formData.get('role').toLowerCase();
        const endpoint = `/api/hr/users/${role}`;

        try {
            await axios.post(endpoint, data, axiosConfig);
            toast.success(`${formData.get('role')} registered successfully!`);
            e.target.reset();
            fetchData();
        } catch (error) {
            const msg = error.response?.data?.message || "Registration failed.";
            toast.error(msg);
        }
    };

    const deleteEmployee = (id) => {
        toast((t) => (
            <div className="flex flex-col gap-2">
                <p className="font-bold text-sm">Remove this employee?</p>
                <p className="text-xs text-gray-500">This will permanently delete their account.</p>
                <div className="flex gap-2 mt-1">
                    <button
                        onClick={async () => {
                            toast.dismiss(t.id);
                            try {
                                await axios.delete(`/api/hr/employees/${id}`, axiosConfig);
                                toast.success("Employee deleted successfully");
                                fetchData();
                            } catch (error) {
                                const msg = error.response?.data?.message || "Error deleting employee. This employee may be a manager.";
                                toast.error(msg);
                            }
                        }}
                        className="bg-red-600 text-white px-3 py-1 rounded text-xs font-bold hover:bg-red-700 transition"
                    >
                        Yes, Remove
                    </button>
                    <button
                        onClick={() => toast.dismiss(t.id)}
                        className="bg-gray-200 text-gray-800 px-3 py-1 rounded text-xs font-bold hover:bg-gray-300 transition"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        ), { duration: 10000 });
    };

    const openEditEmp = async (emp) => {
        const loadingToastId = toast.loading("Fetching employee details...");
        try {
            const res = await axios.get(`/api/hr/employees/${emp.employeeID}`, axiosConfig);
            const freshEmp = res.data;
            
            // Safely extract departmentId: could be a number or nested object
            const deptId = typeof freshEmp.departmentID === 'object' && freshEmp.departmentID !== null
                ? freshEmp.departmentID.departmentID
                : freshEmp.departmentID || "";

            // Safely extract managerId: could be a number or nested object
            const mgrId = typeof freshEmp.managerID === 'object' && freshEmp.managerID !== null
                ? freshEmp.managerID.employeeID
                : freshEmp.managerID || "";

            setEditingEmp({
                id: freshEmp.employeeID,
                firstName: freshEmp.firstName || "",
                lastName: freshEmp.lastName || "",
                phone: freshEmp.phone || "",
                address: freshEmp.address || "",
                gender: freshEmp.gender || "Male",
                dateOfBirth: freshEmp.dateOfBirth ? freshEmp.dateOfBirth.substring(0, 10) : "",
                jobTitle: freshEmp.jobTitle || "",
                salary: freshEmp.salary || "",
                hireDate: freshEmp.hireDate ? freshEmp.hireDate.substring(0, 10) : "",
                status: freshEmp.status || "Active",
                managerId: mgrId,
                departmentId: deptId
            });
            setEditEmpModal(true);
        } catch (error) {
            toast.error("Failed to load employee details.");
        } finally {
            toast.dismiss(loadingToastId);
        }
    };

    const handleEditEmployee = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const managerIdRaw = formData.get('managerId');
        const deptIdRaw = formData.get('departmentId');

        const data = {
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            phone: formData.get('phone'),
            address: formData.get('address'),
            gender: formData.get('gender'),
            dateOfBirth: new Date(formData.get('dateOfBirth')).toISOString(),
            jobTitle: formData.get('jobTitle'),
            salary: parseFloat(formData.get('salary')),
            hireDate: new Date(formData.get('hireDate')).toISOString(),
            status: formData.get('status'),
            managerId: managerIdRaw && managerIdRaw !== "" ? parseInt(managerIdRaw) : null,
            departmentId: deptIdRaw && deptIdRaw !== "" ? parseInt(deptIdRaw) : null
        };

        try {
            await axios.put(`/api/hr/employees/${editingEmp.id}`, data, axiosConfig);
            toast.success("Employee updated successfully!");
            setEditEmpModal(false);
            setEditingEmp(null);
            fetchData();
        } catch (error) {
            const msg = error.response?.data?.message || "Error updating employee";
            toast.error(msg);
        }
    };

    // ====================== RENDER ======================
    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <header className="flex justify-between items-center mb-8 bg-white p-6 rounded-xl shadow-sm border">
                    <h1 className="text-2xl font-bold text-blue-950">HR Dashboard</h1>
                    <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                        <button
                            onClick={() => setActiveTab('overview')}
                            className={`px-4 py-2 rounded-md font-medium transition ${activeTab === 'overview' ? 'bg-blue-950 text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}
                        >
                            Overview
                        </button>
                        <button
                            onClick={() => setActiveTab('departments')}
                            className={`px-4 py-2 rounded-md font-medium transition ${activeTab === 'departments' ? 'bg-blue-950 text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}
                        >
                            Departments
                        </button>
                        <button
                            onClick={() => setActiveTab('employees')}
                            className={`px-4 py-2 rounded-md font-medium transition ${activeTab === 'employees' ? 'bg-blue-950 text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}
                        >
                            Employees
                        </button>
                        <button
                            onClick={() => setActiveTab('applicants')}
                            className={`px-4 py-2 rounded-md font-medium transition ${activeTab === 'applicants' ? 'bg-blue-950 text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}
                        >
                            Applicants
                        </button>
                        <button
                            onClick={() => setActiveTab('recruitment')}
                            className={`px-4 py-2 rounded-md font-medium transition ${activeTab === 'recruitment' ? 'bg-blue-950 text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}
                        >
                            Recruitment
                        </button>
                        <button
                            onClick={() => setActiveTab('rank-candidates')}
                            className={`px-4 py-2 rounded-md font-medium transition ${activeTab === 'rank-candidates' ? 'bg-blue-950 text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}
                        >
                            Rank Candidates
                        </button>
                        <button
                            onClick={() => setActiveTab('reports')}
                            className={`px-4 py-2 rounded-md font-medium transition ${activeTab === 'reports' ? 'bg-blue-950 text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}
                        >
                            AI Report
                        </button>
                        <button
                            onClick={() => setActiveTab('self-service')}
                            className={`px-4 py-2 rounded-md font-medium transition ${activeTab === 'self-service' ? 'bg-blue-950 text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}
                        >
                            Self Service
                        </button>
                    </div>
                </header>

                {loading ? (
                    <div className="text-center py-20 font-bold animate-pulse text-blue-950">Loading...</div>
                ) : activeTab === 'overview' ? (
                    <HrDashboardOverview />
                ) : activeTab === 'recruitment' ? (
                    <HrRecruitment />
                ) : activeTab === 'rank-candidates' ? (
                    <HrRankCandidates />
                ) : activeTab === 'reports' ? (
                    <div className="bg-white rounded-xl shadow-sm border p-6">
                        <div className="flex gap-4 mb-6">
                            <input 
                                type="text"
                                className="flex-1 border p-3 rounded-lg focus:ring-2 focus:ring-blue-950 outline-none"
                                placeholder="E.g., Show me all active employees in IT department..."
                                value={reportQuery}
                                onChange={(e) => setReportQuery(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleAskReport()}
                            />
                            <button 
                                onClick={handleAskReport}
                                disabled={reportLoading}
                                className="bg-blue-950 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-900 transition disabled:opacity-50"
                            >
                                {reportLoading ? "Generating..." : "Generate Report"}
                            </button>
                        </div>

                        {reportResult && reportResult.executionError ? (
                               <div className="bg-red-50 text-red-600 p-4 rounded-lg font-semibold">{reportResult.executionError}</div>
                        ) : reportResult && reportResult.data ? (
                            <div className="space-y-4">
                                {reportResult.aiMetadata?.analysis && (
                                    <div className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-lg">
                                        <h4 className="font-bold flex items-center gap-2"><i className="fa-solid fa-lightbulb"></i> AI Correction Analysis</h4>
                                        <p className="text-sm mt-1">{reportResult.aiMetadata.analysis}</p>
                                        {(reportResult.aiMetadata.corrected_sql || reportResult.aiMetadata.correctedSql) && (
                                            <div className="mt-2 bg-gray-900 text-green-400 p-4 rounded-lg text-sm font-mono overflow-x-auto shadow-inner">
                                                {reportResult.aiMetadata.corrected_sql || reportResult.aiMetadata.correctedSql}
                                            </div>
                                        )}
                                    </div>
                                )}
                                <div className="overflow-x-auto border rounded-xl">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-gray-50 border-b">
                                                {reportResult.data.length > 0 && Object.keys(reportResult.data[0]).map((k, i) => (
                                                    <th key={i} className="p-4 font-bold text-sm text-blue-950 capitalize whitespace-nowrap">{k.replace(/_/g, ' ')}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {reportResult.data.map((row, i) => (
                                                <tr key={i} className="border-b hover:bg-gray-50 transition">
                                                    {Object.values(row).map((val, idx) => (
                                                        <td key={idx} className="p-4 text-sm text-gray-700">{formatAIValue(val)}</td>
                                                    ))}
                                                </tr>
                                            ))}
                                            {reportResult.data.length === 0 && (
                                                <tr><td className="p-4 text-center text-gray-400">No records found for this query.</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                                
                                {/* Feedback Section */}
                                <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg flex flex-col mt-6 gap-4 shadow-sm">
                                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                                        <span className="text-blue-950 font-medium">Was this result what you expected?</span>
                                        <div className="flex gap-3">
                                            <button 
                                                onClick={() => handleFeedback(true)}
                                                disabled={feedbackStatus !== null}
                                                className={`px-4 py-2 rounded font-bold transition flex items-center gap-2 ${feedbackStatus === 'true' ? 'bg-green-600 text-white' : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'}`}
                                            >
                                                <i className="fa-solid fa-thumbs-up"></i> Yes, Accurate
                                            </button>
                                            <button 
                                                onClick={() => handleFeedback(false)}
                                                disabled={feedbackStatus !== null}
                                                className={`px-4 py-2 rounded font-bold transition flex items-center gap-2 ${feedbackStatus === 'false' ? 'bg-red-600 text-white' : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'}`}
                                            >
                                                <i className="fa-solid fa-thumbs-down"></i> No, Incorrect
                                            </button>
                                        </div>
                                    </div>
                                    {feedbackStatus === null && (
                                        <div className="w-full mt-2">
                                            <textarea 
                                                className="w-full border border-blue-200 p-3 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
                                                placeholder="If incorrect, please explain what went wrong to help AI improve (e.g. 'I meant marketing department, not HR')..."
                                                rows="2"
                                                value={feedbackComment}
                                                onChange={(e) => setFeedbackComment(e.target.value)}
                                            ></textarea>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : null}
                    </div>
                ) : activeTab === 'self-service' ? (
                    <div className="bg-white rounded-xl shadow-sm border p-6 overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b bg-gray-50">
                                    <th className="p-4 font-bold text-sm text-blue-950">Employee</th>
                                    <th className="p-4 font-bold text-sm text-blue-950">Manager</th>
                                    <th className="p-4 font-bold text-sm text-blue-950">Type &amp; Reason</th>
                                    <th className="p-4 font-bold text-sm text-blue-950 hidden md:table-cell">Details</th>
                                    <th className="p-4 font-bold text-sm text-blue-950 text-center">Process</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pendingRequests.map(req => (
                                    <tr key={req.requestID} className="border-b hover:bg-gray-50 transition">
                                        <td className="p-4">
                                            <div className="font-bold text-sm text-blue-950">{req.employeeName}</div>
                                        </td>
                                        <td className="p-4 text-sm text-gray-600">
                                            {req.managerName || <span className="italic text-gray-400">None</span>}
                                        </td>
                                        <td className="p-4">
                                            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded inline-block mb-1">{req.requestType}</span>
                                            <div className="text-sm text-gray-600 truncate max-w-[200px]" title={req.description}>{req.description}</div>
                                        </td>
                                        <td className="p-4 text-xs text-gray-500 hidden md:table-cell">
                                            {req.requestedAmount && <div>Amount: <span className="font-bold text-gray-700">${req.requestedAmount}</span></div>}
                                            {req.startDate && <div>From: {new Date(req.startDate).toLocaleDateString()}</div>}
                                            {req.endDate && <div>To: {new Date(req.endDate).toLocaleDateString()}</div>}
                                        </td>
                                        <td className="p-4 text-center">
                                            {req.status === 'Pending' ? (
                                                <div className="flex justify-center gap-2">
                                                    <button onClick={() => handleProcessRequest(req.requestID, 'Approved')} className="bg-green-100 text-green-700 hover:bg-green-200 px-3 py-1.5 rounded text-xs font-bold transition flex items-center gap-1">
                                                        <i className="fa-solid fa-check"></i> Approve
                                                    </button>
                                                    <button onClick={() => handleProcessRequest(req.requestID, 'Rejected')} className="bg-red-100 text-red-700 hover:bg-red-200 px-3 py-1.5 rounded text-xs font-bold transition flex items-center gap-1">
                                                        <i className="fa-solid fa-xmark"></i> Reject
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className={`px-2 py-1 rounded text-xs font-bold ${req.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                    {req.status}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {pendingRequests.length === 0 && (
                                    <tr><td colSpan="5" className="p-10 text-center text-gray-400">No pending requests to process.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                ) : activeTab === 'applicants' ? (
                    <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
                        <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
                            <h2 className="font-bold text-blue-950">Applicant Management</h2>
                            <div className="flex items-center gap-2">
                                <label className="text-sm font-semibold text-gray-600">Filter Status:</label>
                                <select 
                                    value={applicantStatusFilter} 
                                    onChange={(e) => setApplicantStatusFilter(e.target.value)}
                                    className="border p-2 rounded-lg text-sm outline-none focus:border-blue-500"
                                >
                                    <option value="All">All Applicants</option>
                                    <option value="Approved">Approved</option>
                                    <option value="Rejected">Rejected</option>
                                    <option value="Pending">Pending</option>
                                    <option value="Not Applied Yet">Not Applied Yet</option>
                                </select>
                            </div>
                        </div>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b bg-gray-50">
                                    <th className="p-4 font-bold text-sm text-blue-950">Applicant Name</th>
                                    <th className="p-4 font-bold text-sm text-blue-950">Email</th>
                                    <th className="p-4 font-bold text-sm text-blue-950">Phone</th>
                                    <th className="p-4 font-bold text-sm text-blue-950">Registered On</th>
                                    <th className="p-4 font-bold text-sm text-blue-950">Status</th>
                                    <th className="p-4 font-bold text-sm text-blue-950">CV File</th>
                                </tr>
                            </thead>
                            <tbody>
                                {processedApplicants.map(app => (
                                    <tr key={app.applicantID} className="border-b hover:bg-gray-50 transition">
                                        <td className="p-4 font-semibold text-blue-950 whitespace-nowrap">{app.firstName} {app.lastName}</td>
                                        <td className="p-4 text-sm text-gray-600">{app.email}</td>
                                        <td className="p-4 text-sm text-gray-500">{app.phone || 'N/A'}</td>
                                        <td className="p-4 text-sm text-gray-500">{new Date(app.appliedDate).toLocaleDateString()}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold whitespace-nowrap ${
                                                app.overallStatus === 'Approved' ? 'bg-green-100 text-green-700' :
                                                app.overallStatus === 'Rejected' ? 'bg-red-100 text-red-700' :
                                                app.overallStatus === 'Pending' ? 'bg-amber-100 text-amber-700' :
                                                'bg-gray-100 text-gray-700'
                                            }`}>
                                                {app.overallStatus}
                                            </span>
                                        </td>
                                        <td className="p-4 text-sm">
                                            {app.cV_File ? (
                                                <button onClick={() => setViewCvModal(app.cV_File)} className="text-blue-600 font-bold hover:underline gap-2 flex items-center">
                                                    <i className="fa-solid fa-file-pdf"></i> View CV
                                                </button>
                                            ) : (
                                                <span className="text-gray-400 italic text-xs">No CV</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {processedApplicants.length === 0 && (
                                    <tr><td colSpan="6" className="p-10 text-center text-gray-400">No applicants found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                        {/* ======= SIDEBAR FORM ======= */}
                        <div className="lg:col-span-1">
                            <div className="bg-white p-6 rounded-xl shadow-sm border sticky top-6">

                                {activeTab === 'departments' ? (
                                    /* ADD DEPARTMENT FORM */
                                    <form onSubmit={handleAddDepartment} className="flex flex-col gap-4">
                                        <h3 className="font-bold text-lg border-b pb-2 text-blue-950">New Department</h3>
                                        <input
                                            name="name"
                                            placeholder="Department Name"
                                            className="border p-2 rounded outline-none focus:ring-1 ring-blue-500"
                                            required
                                        />
                                        <textarea
                                            name="description"
                                            placeholder="Description (optional)"
                                            className="border p-2 rounded outline-none focus:ring-1 ring-blue-500"
                                            rows="3"
                                        />
                                        <div className="flex flex-col gap-1">
                                            <select name="managerId" className="border p-2 rounded bg-gray-50 text-sm">
                                                <option value="">Select Manager (optional)</option>
                                                {employees.map(emp => (
                                                    <option key={emp.employeeID} value={emp.employeeID}>
                                                        {emp.firstName} {emp.lastName} ({safeStr(emp.jobTitle) || 'No Title'})
                                                    </option>
                                                ))}
                                            </select>
                                            <p className="text-xs text-amber-600 mt-1">
                                                <i className="fa-solid fa-circle-info mr-1"></i>
                                                Only employees registered with the <strong>Manager</strong> role can be assigned as department manager.
                                            </p>
                                        </div>
                                        <button
                                            type="submit"
                                            className="bg-blue-950 text-white py-2 rounded font-bold hover:bg-blue-900 transition"
                                        >
                                            Save Department
                                        </button>
                                    </form>
                                ) : (
                                    /* ADD EMPLOYEE FORM */
                                    <form onSubmit={handleAddUser} className="flex flex-col gap-2">
                                        <h3 className="font-bold text-lg border-b pb-2 text-blue-950">Register Employee</h3>
                                        <select name="role" className="border p-2 rounded bg-blue-50 font-bold">
                                            <option value="Employee">Employee</option>
                                            <option value="Manager">Manager</option>
                                        </select>

                                        <div className="grid grid-cols-2 gap-2">
                                            <input name="firstName" placeholder="First Name" className="border p-1.5 text-sm rounded" required />
                                            <input name="lastName" placeholder="Last Name" className="border p-1.5 text-sm rounded" required />
                                        </div>
                                        <input name="email" type="email" placeholder="Email" className="border p-1.5 text-sm rounded" required />
                                        <input name="password" type="password" placeholder="Password (min 8 chars)" className="border p-1.5 text-sm rounded" required />
                                        <input name="phone" placeholder="Phone Number" className="border p-1.5 text-sm rounded" required />
                                        <input name="address" placeholder="Address" className="border p-1.5 text-sm rounded" required />

                                        <div className="grid grid-cols-2 gap-2">
                                            <select name="gender" className="border p-1.5 text-sm rounded">
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                            </select>
                                            <select name="status" className="border p-1.5 text-sm rounded">
                                                <option value="Active">Active</option>
                                                <option value="OnLeave">OnLeave</option>
                                            </select>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2">
                                            <div>
                                                <label className="text-[10px] text-gray-500 ml-1">Birth Date</label>
                                                <input name="dateOfBirth" type="date" className="border p-1.5 w-full text-xs rounded" required />
                                            </div>
                                            <div>
                                                <label className="text-[10px] text-gray-500 ml-1">Hire Date</label>
                                                <input name="hireDate" type="date" className="border p-1.5 w-full text-xs rounded" required />
                                            </div>
                                        </div>

                                        <input name="jobTitle" placeholder="Job Title" className="border p-1.5 text-sm rounded" required />
                                        <input name="salary" type="number" placeholder="Salary" className="border p-1.5 text-sm rounded" required />

                                        {/* Department Assignment */}
                                        <select name="deptId" className="border p-1.5 text-sm rounded bg-gray-50" required>
                                            <option value="">Select Department</option>
                                            {departments.map(d => (
                                                <option key={d.departmentID} value={d.departmentID}>
                                                    {d.departmentName}
                                                </option>
                                            ))}
                                        </select>

                                        {/* Manager Assignment */}
                                        <select name="managerId" className="border p-1.5 text-sm rounded bg-gray-50">
                                            <option value="">No Manager Assigned</option>
                                            {employees.map(emp => (
                                                <option key={emp.employeeID} value={emp.employeeID}>
                                                    {emp.firstName} {emp.lastName} ({safeStr(emp.jobTitle) || 'No Title'})
                                                </option>
                                            ))}
                                        </select>

                                        <button
                                            type="submit"
                                            className="bg-blue-950 text-white py-2 rounded font-bold hover:bg-blue-900 mt-2 transition"
                                        >
                                            Register Staff
                                        </button>
                                    </form>
                                )}
                            </div>
                        </div>

                        {/* ======= TABLES ======= */}
                        <div className="lg:col-span-2">
                            <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">

                                {activeTab === 'departments' ? (
                                    <>
                                        <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
                                            <div className="relative w-full max-w-sm">
                                                <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                                                <input 
                                                    type="text" 
                                                    placeholder="Search Departments..." 
                                                    value={deptSearch}
                                                    onChange={e => setDeptSearch(e.target.value)}
                                                    className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm outline-none focus:border-blue-500"
                                                />
                                            </div>
                                        </div>
                                    <table className="w-full text-left border-collapse">
                                        <thead className="bg-gray-50 border-b">
                                            <tr>
                                                <th className="p-4 font-bold text-sm">ID</th>
                                                <th className="p-4 font-bold text-sm">Department</th>
                                                <th className="p-4 font-bold text-sm">Description</th>
                                                <th className="p-4 font-bold text-sm">Manager</th>
                                                <th className="p-4 font-bold text-sm text-center">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredDepartments.map(dept => (
                                                <tr key={dept.departmentID} className="border-b hover:bg-gray-50 transition">
                                                    <td className="p-4 text-xs text-gray-400 font-mono">#{dept.departmentID}</td>
                                                    <td className="p-4 font-semibold text-blue-950">{safeStr(dept.departmentName)}</td>
                                                    <td className="p-4 text-gray-500 text-sm">{safeStr(dept.description) || "—"}</td>
                                                    <td className="p-4 text-gray-600 text-sm">{dept.manager ? `${dept.manager.firstName} ${dept.manager.lastName}` : "Unassigned"}</td>
                                                    <td className="p-4 text-center">
                                                        <div className="flex justify-center gap-2">
                                                            <button
                                                                onClick={() => openEditDept(dept)}
                                                                className="text-blue-600 hover:bg-blue-50 p-2 rounded transition"
                                                                title="Edit Department"
                                                            >
                                                                <i className="fa-solid fa-pen-to-square"></i>
                                                            </button>
                                                            <button
                                                                onClick={() => deleteDepartment(dept.departmentID)}
                                                                className="text-red-500 hover:bg-red-50 p-2 rounded transition"
                                                                title="Delete Department"
                                                            >
                                                                <i className="fa-solid fa-trash-can"></i>
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                            {filteredDepartments.length === 0 && (
                                                <tr>
                                                    <td colSpan="5" className="p-10 text-center text-gray-400">No departments found matching your search.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                    </>
                                ) : (
                                    <>
                                        <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
                                            <div className="relative w-full max-w-sm">
                                                <i className="fa-solid fa-user-magnifying-glass absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                                                <input 
                                                    type="text" 
                                                    placeholder="Search Employees by Name or Email..." 
                                                    value={empSearch}
                                                    onChange={e => setEmpSearch(e.target.value)}
                                                    className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm outline-none focus:border-blue-500"
                                                />
                                            </div>
                                        </div>
                                    <table className="w-full text-left border-collapse">
                                        <thead className="bg-gray-50 border-b">
                                            <tr>
                                                <th className="p-4 font-bold text-sm">ID</th>
                                                <th className="p-4 font-bold text-sm">Employee</th>
                                                <th className="p-4 font-bold text-sm">Job Title</th>
                                                <th className="p-4 font-bold text-sm">Department</th>
                                                <th className="p-4 font-bold text-sm text-center">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredEmployees.map(emp => (
                                                <tr key={emp.employeeID} className="border-b hover:bg-gray-50 transition">
                                                    <td className="p-4 text-xs text-gray-400 font-mono">#{emp.employeeID}</td>
                                                    <td className="p-4">
                                                        <div className="font-bold text-sm text-blue-950">{safeStr(emp.firstName)} {safeStr(emp.lastName)}</div>
                                                        <div className="text-xs text-gray-400">{safeStr(emp.email)}</div>
                                                    </td>
                                                    <td className="p-4 text-xs font-semibold text-blue-600 uppercase">{safeStr(emp.jobTitle) || "—"}</td>
                                                    <td className="p-4 text-xs text-gray-500">{safeStr(emp.department) || "Unassigned"}</td>
                                                    <td className="p-4 text-center">
                                                        <div className="flex justify-center gap-2">
                                                            <button
                                                                onClick={() => openEditEmp(emp)}
                                                                className="text-blue-600 hover:bg-blue-50 p-2 rounded transition"
                                                                title="Edit Employee"
                                                            >
                                                                <i className="fa-solid fa-pen-to-square"></i>
                                                            </button>
                                                            <button
                                                                onClick={() => deleteEmployee(emp.employeeID)}
                                                                className="text-red-500 hover:bg-red-50 p-2 rounded transition"
                                                                title="Delete Employee"
                                                            >
                                                                <i className="fa-solid fa-user-minus"></i>
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                            {filteredEmployees.length === 0 && (
                                                <tr>
                                                    <td colSpan="5" className="p-10 text-center text-gray-400">No employees found matching your search.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* ======= EDIT DEPARTMENT MODAL ======= */}
            {editDeptModal && editingDept && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-bold text-blue-950">
                                Edit Department <span className="text-gray-400 text-sm font-mono">#{editingDept.id}</span>
                            </h2>
                            <button
                                onClick={() => { setEditDeptModal(false); setEditingDept(null); }}
                                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
                            >
                                &times;
                            </button>
                        </div>
                        <form onSubmit={handleEditDepartment} className="flex flex-col gap-4">
                            <div className="flex flex-col gap-1">
                                <label className="text-sm font-semibold text-blue-950">Department Name</label>
                                <input
                                    name="departmentName"
                                    defaultValue={editingDept.departmentName}
                                    className="border p-2 rounded outline-none focus:ring-1 ring-blue-500"
                                    required
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-sm font-semibold text-blue-950">Description</label>
                                <textarea
                                    name="description"
                                    defaultValue={editingDept.description}
                                    className="border p-2 rounded outline-none focus:ring-1 ring-blue-500"
                                    rows="3"
                                />
                            </div>
                            <div className="flex gap-3 mt-2">
                                <button
                                    type="submit"
                                    className="flex-1 bg-blue-950 text-white py-2 rounded font-bold hover:bg-blue-900 transition"
                                >
                                    Save Changes
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setEditDeptModal(false); setEditingDept(null); }}
                                    className="flex-1 bg-gray-100 text-gray-700 py-2 rounded font-bold hover:bg-gray-200 transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ======= EDIT EMPLOYEE MODAL ======= */}
            {editEmpModal && editingEmp && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl p-6 my-8">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-bold text-blue-950">
                                Edit Employee <span className="text-gray-400 text-sm font-mono">#{editingEmp.id}</span>
                            </h2>
                            <button
                                onClick={() => { setEditEmpModal(false); setEditingEmp(null); }}
                                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
                            >
                                &times;
                            </button>
                        </div>
                        <form onSubmit={handleEditEmployee} className="grid grid-cols-1 md:grid-cols-2 gap-4">

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-semibold text-blue-950">First Name</label>
                                <input name="firstName" defaultValue={editingEmp.firstName} className="border p-2 text-sm rounded outline-none focus:ring-1 ring-blue-500" required />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-semibold text-blue-950">Last Name</label>
                                <input name="lastName" defaultValue={editingEmp.lastName} className="border p-2 text-sm rounded outline-none focus:ring-1 ring-blue-500" required />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-semibold text-blue-950">Phone</label>
                                <input name="phone" defaultValue={editingEmp.phone} className="border p-2 text-sm rounded outline-none focus:ring-1 ring-blue-500" />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-semibold text-blue-950">Job Title</label>
                                <input name="jobTitle" defaultValue={editingEmp.jobTitle} className="border p-2 text-sm rounded outline-none focus:ring-1 ring-blue-500" />
                            </div>

                            <div className="md:col-span-2 flex flex-col gap-1">
                                <label className="text-xs font-semibold text-blue-950">Address</label>
                                <input name="address" defaultValue={editingEmp.address} className="border p-2 text-sm rounded outline-none focus:ring-1 ring-blue-500" />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-semibold text-blue-950">Gender</label>
                                <select name="gender" defaultValue={editingEmp.gender} className="border p-2 text-sm rounded bg-gray-50">
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                </select>
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-semibold text-blue-950">Status</label>
                                <select name="status" defaultValue={editingEmp.status} className="border p-2 text-sm rounded bg-gray-50">
                                    <option value="Active">Active</option>
                                    <option value="OnLeave">OnLeave</option>
                                </select>
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-semibold text-blue-950">Date of Birth</label>
                                <input name="dateOfBirth" type="date" defaultValue={editingEmp.dateOfBirth} className="border p-2 text-sm rounded outline-none focus:ring-1 ring-blue-500" />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-semibold text-blue-950">Hire Date</label>
                                <input name="hireDate" type="date" defaultValue={editingEmp.hireDate} className="border p-2 text-sm rounded outline-none focus:ring-1 ring-blue-500" />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-semibold text-blue-950">Salary</label>
                                <input name="salary" type="number" defaultValue={editingEmp.salary} className="border p-2 text-sm rounded outline-none focus:ring-1 ring-blue-500" />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-semibold text-blue-950">Department</label>
                                <select name="departmentId" defaultValue={editingEmp.departmentId} className="border p-2 text-sm rounded bg-gray-50">
                                    <option value="">Unassigned</option>
                                    {departments.map(d => (
                                        <option key={d.departmentID} value={d.departmentID}>
                                            {d.departmentName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="md:col-span-2 flex flex-col gap-1">
                                <label className="text-xs font-semibold text-blue-950">Manager (optional)</label>
                                <select name="managerId" defaultValue={editingEmp.managerId} className="border p-2 text-sm rounded bg-gray-50">
                                    <option value="">No Manager</option>
                                    {employees
                                        .filter(e => e.employeeID !== editingEmp.id)
                                        .map(emp => (
                                            <option key={emp.employeeID} value={emp.employeeID}>
                                                {emp.firstName} {emp.lastName} ({safeStr(emp.jobTitle) || 'No Title'})
                                            </option>
                                        ))}
                                </select>
                            </div>

                            <div className="md:col-span-2 flex gap-3 mt-2">
                                <button
                                    type="submit"
                                    className="flex-1 bg-blue-950 text-white py-2 rounded font-bold hover:bg-blue-900 transition"
                                >
                                    Save Changes
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setEditEmpModal(false); setEditingEmp(null); }}
                                    className="flex-1 bg-gray-100 text-gray-700 py-2 rounded font-bold hover:bg-gray-200 transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* View CV Modal */}
            {viewCvModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 pt-10 pb-10">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl h-full flex flex-col overflow-hidden">
                        <div className="flex justify-between items-center p-4 border-b">
                            <h2 className="text-xl font-bold text-blue-950">Applicant CV Document</h2>
                            <button onClick={() => setViewCvModal(null)} className="text-gray-400 hover:text-gray-600 text-3xl leading-none font-bold">&times;</button>
                        </div>
                        <div className="flex flex-1 overflow-hidden bg-gray-100 items-center justify-center">
                            <iframe 
                                src={'http://localhost:5208' + viewCvModal} 
                                className="w-full h-full border-0"
                                title="CV Document Viewer"
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
```

# src\pages\HrDashboard\HrDashboardOverview.jsx

```jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function HrDashboardOverview() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem("userToken");
    const axiosConfig = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    };

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get('/api/hr/dashboard-stats', axiosConfig);
                setStats(res.data);
            } catch (error) {
                toast.error("Failed to load dashboard statistics");
            } finally {
                setLoading(false);
            }
        };
        if (token) {
            fetchStats();
        }
    }, [token]);

    if (loading) {
        return <div className="flex justify-center items-center py-20 text-blue-950 font-bold animate-pulse">Loading Statistics...</div>;
    }

    if (!stats) return null;

    return (
        <div className="space-y-6">
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                
                <StatCard 
                    title="Total Employees" 
                    value={stats.totalEmployees} 
                    icon="fa-users" 
                    colorFrom="from-blue-600" 
                    colorTo="to-indigo-800"
                    className="sm:col-span-2 lg:col-span-2"
                />
                <StatCard 
                    title="Total Departments" 
                    value={stats.totalDepartments} 
                    icon="fa-building" 
                    colorFrom="from-emerald-400" 
                    colorTo="to-teal-600"
                />
                <StatCard 
                    title="Open Vacancies" 
                    value={stats.totalOpenJobVacancies} 
                    icon="fa-briefcase" 
                    colorFrom="from-amber-400" 
                    colorTo="to-orange-500"
                />
                <StatCard 
                    title="Total Applications" 
                    value={stats.totalApplications} 
                    icon="fa-file-lines" 
                    colorFrom="from-purple-500" 
                    colorTo="to-fuchsia-600"
                />
                <StatCard 
                    title="Managers" 
                    value={stats.totalManagers} 
                    icon="fa-user-tie" 
                    colorFrom="from-cyan-400" 
                    colorTo="to-blue-500"
                />
                <StatCard 
                    title="Total Applicants" 
                    value={stats.totalApplicants} 
                    icon="fa-id-card" 
                    colorFrom="from-rose-400" 
                    colorTo="to-red-500"
                />
                <StatCard 
                    title="Self-Service Req" 
                    value={stats.totalSelfServiceRequests} 
                    icon="fa-hand-paper" 
                    colorFrom="from-sky-400" 
                    colorTo="to-indigo-500"
                />
                
            </div>

            {/* Department Breakdown */}
            <div className="bg-white rounded-2xl shadow-sm border p-6 hover:shadow-md transition-shadow duration-300">
                <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                    <i className="fa-solid fa-chart-pie text-blue-600"></i> Employees Per Department
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {stats.employeesPerDepartment.map((dept, idx) => (
                        <div key={idx} className="group relative overflow-hidden bg-white rounded-2xl p-4 border border-gray-100 hover:border-blue-300 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col items-center justify-center gap-1">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <span className="relative z-10 text-3xl font-black text-blue-950">{dept.employeeCount}</span>
                            <span className="relative z-10 font-medium text-gray-500 text-[10px] text-center uppercase tracking-widest">{dept.departmentName}</span>
                        </div>
                    ))}
                    {stats.employeesPerDepartment.length === 0 && (
                        <div className="col-span-full text-gray-500 italic text-center py-4">No department data available.</div>
                    )}
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, icon, colorFrom, colorTo, className = "" }) {
    return (
        <div className={`group relative overflow-hidden rounded-[2rem] shadow-sm border border-white/20 p-6 bg-gradient-to-br ${colorFrom} ${colorTo} text-white hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 ${className}`}>
            {/* Decorative background shapes to enhance "shape" */}
            <div className="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity duration-500"></div>
            <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-32 h-32 bg-black opacity-10 rounded-full blur-xl"></div>
            
            {/* Background Icon */}
            <i className={`fa-solid ${icon} absolute -bottom-4 -right-2 text-8xl opacity-10 transform -rotate-12 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-500`}></i>
            
            <div className="relative z-10 flex flex-col h-full justify-between min-h-[120px]">
                <div className="flex justify-between items-start mb-4">
                    <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md shadow-inner border border-white/30">
                        <i className={`fa-solid ${icon} text-white text-xl`}></i>
                    </div>
                    <h3 className="font-bold text-white/90 text-xs uppercase tracking-widest text-right max-w-[60%]">{title}</h3>
                </div>
                <div>
                    <span className="text-5xl font-black tracking-tight drop-shadow-md">{value}</span>
                </div>
            </div>
        </div>
    );
}

```

# src\pages\HrRecruitment\HrRankCandidates.jsx

```jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function HrRankCandidates() {
    const [jobs, setJobs] = useState([]);
    const [selectedJobId, setSelectedJobId] = useState('');
    const [rankedCandidates, setRankedCandidates] = useState([]);
    const [loading, setLoading] = useState(false);
    const [rankingLoading, setRankingLoading] = useState(false);
    
    // Config parameters
    const [topN, setTopN] = useState(10);
    const [threshold, setThreshold] = useState(0.75);

    const token = localStorage.getItem("userToken");
    const axiosConfig = {
        headers: { Authorization: `Bearer ${token}` }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/hr/recruitment/jobs', axiosConfig);
            setJobs(res.data);
            if (res.data.length > 0) {
                setSelectedJobId(res.data[0].jobID);
            }
        } catch (error) {
            toast.error("Failed to load jobs");
        } finally {
            setLoading(false);
        }
    };

    const handleRankCandidates = async () => {
        if (!selectedJobId) {
            toast.error("Please select a job first.");
            return;
        }
        setRankingLoading(true);
        setRankedCandidates([]);
        try {
            const res = await axios.get(`/api/hr/recruitment/jobs/${selectedJobId}/rank-candidates`, {
                ...axiosConfig,
                params: {
                    top_n: topN,
                    threshold: threshold
                }
            });
            setRankedCandidates(res.data.candidates || []);
            if (!res.data.candidates || res.data.candidates.length === 0) {
                toast("No candidates met the threshold.", { icon: "ℹ️" });
            } else {
                toast.success("Candidates ranked successfully!");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to rank candidates");
            setRankedCandidates([]);
        } finally {
            setRankingLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border p-6 min-h-[500px]">
            <div className="flex flex-col md:flex-row gap-6 border-b pb-6 mb-6">
                <div className="flex-1">
                    <h2 className="text-xl font-bold text-indigo-950 flex items-center gap-2 mb-4">
                        <i className="fa-solid fa-robot text-indigo-600"></i> AI Candidate Ranking
                    </h2>
                    <p className="text-gray-600 text-sm">
                        Select a job posting and use our AI model to automatically parse and rank all applicant CVs against the job requirements.
                    </p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4 items-end bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                    <div>
                        <label className="text-xs font-bold text-indigo-950 block mb-1 uppercase tracking-wide">Select Job</label>
                        <select 
                            value={selectedJobId} 
                            onChange={e => setSelectedJobId(e.target.value)}
                            className="border p-2.5 rounded-lg outline-none focus:ring-2 ring-indigo-500 w-full sm:w-64 bg-white font-medium"
                            disabled={loading}
                        >
                            {loading ? <option>Loading jobs...</option> : jobs.map(j => (
                                <option key={j.jobID} value={j.jobID}>{j.title}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-indigo-950 block mb-1 uppercase tracking-wide">Top N</label>
                        <input 
                            type="number" min="1" max="50" 
                            value={topN} 
                            onChange={e => setTopN(parseInt(e.target.value) || 10)} 
                            className="border p-2.5 rounded-lg outline-none focus:ring-2 ring-indigo-500 w-20 text-center font-medium" 
                        />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-indigo-950 block mb-1 uppercase tracking-wide">Threshold</label>
                        <input 
                            type="number" step="0.05" min="0" max="1" 
                            value={threshold} 
                            onChange={e => setThreshold(parseFloat(e.target.value) || 0)} 
                            className="border p-2.5 rounded-lg outline-none focus:ring-2 ring-indigo-500 w-24 text-center font-medium" 
                        />
                    </div>
                    <button 
                        onClick={handleRankCandidates}
                        disabled={rankingLoading || !selectedJobId}
                        className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-indigo-700 transition shadow-md disabled:opacity-50 whitespace-nowrap h-[42px]"
                    >
                        {rankingLoading ? <><i className="fa-solid fa-spinner fa-spin mr-2"></i>Ranking...</> : "Rank AI"}
                    </button>
                </div>
            </div>

            <div className="flex-1">
                {rankingLoading ? (
                    <div className="py-20 text-center flex flex-col items-center justify-center">
                        <i className="fa-solid fa-robot fa-bounce text-5xl text-indigo-400 mb-6"></i>
                        <h3 className="text-indigo-950 font-bold text-lg mb-2">Analyzing Resumes...</h3>
                        <p className="text-gray-500 text-sm animate-pulse max-w-sm">The AI is currently reading candidate CVs, evaluating their skills, and comparing them to the job description...</p>
                    </div>
                ) : rankedCandidates.length > 0 ? (
                    <div>
                        <h3 className="font-bold text-gray-800 mb-4 flex justify-between items-center">
                            <span>Top {rankedCandidates.length} Matches</span>
                            <span className="text-xs font-normal text-gray-500 bg-gray-100 px-3 py-1 rounded-full">Score &gt; {threshold * 100}%</span>
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {rankedCandidates.map((rawCandidate, index) => {
                                const candidateId = rawCandidate.applicant_id || rawCandidate.id || rawCandidate.Id || index;
                                const score = rawCandidate.similarity ?? rawCandidate.score ?? rawCandidate.Score ?? 0;
                                const metadata = rawCandidate.metadata || rawCandidate.Metadata || {};
                                const name = metadata.name || metadata.Name || metadata.firstName || 'Unknown Candidate';
                                const skills = metadata.skills || metadata.Skills || null;
                                
                                return (
                                <div key={candidateId} className="border border-gray-200 rounded-xl p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-white hover:border-indigo-300 hover:shadow-lg transition-all group">
                                    <div className={`flex-shrink-0 w-14 h-14 rounded-full flex items-center justify-center font-black text-xl shadow-inner
                                        ${index === 0 ? 'bg-amber-100 text-amber-600 border-2 border-amber-300' : 
                                          index === 1 ? 'bg-slate-100 text-slate-500 border-2 border-slate-300' : 
                                          index === 2 ? 'bg-orange-50 text-orange-800 border-2 border-orange-200' : 
                                          'bg-indigo-50 text-indigo-800'}`}>
                                        #{index + 1}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-bold text-lg text-gray-900 group-hover:text-indigo-700 transition-colors">
                                            {name}
                                        </h3>
                                        <div className="mt-2 flex flex-wrap gap-1">
                                            {skills ? 
                                                skills.split(',').map((skill, i) => (
                                                    <span key={i} className="bg-gray-100 text-gray-600 text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded">
                                                        {skill.trim()}
                                                    </span>
                                                )) 
                                            : <span className="text-xs text-gray-400 italic">No specific skills extracted</span>}
                                        </div>
                                        {/* Debug info if properties are entirely missing */}
                                        {name === 'Unknown Candidate' && (
                                            <div className="text-[9px] text-red-400 mt-1 break-all">
                                                Raw Data: {JSON.stringify(rawCandidate)}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex flex-col items-end justify-center h-full border-l pl-4 border-gray-100">
                                        <div className={`text-3xl font-black ${score >= 0.8 ? 'text-green-500' : score >= 0.6 ? 'text-indigo-500' : 'text-amber-500'}`}>
                                            {Math.round(score * 100)}%
                                        </div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Match</p>
                                    </div>
                                </div>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <div className="py-20 text-center flex flex-col items-center justify-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <i className="fa-solid fa-clipboard-user text-3xl text-gray-300"></i>
                        </div>
                        <h3 className="font-bold text-gray-600">No Candidates Ranked</h3>
                        <p className="text-sm text-gray-400 mt-1 max-w-sm">Select a job from the top menu and click "Rank AI" to evaluate submitted applications.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

```

# src\pages\HrRecruitment\HrRecruitment.jsx

```jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function HrRecruitment() {
    const [activeTab, setActiveTab] = useState('jobs');
    const [jobs, setJobs] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [selectedJobId, setSelectedJobId] = useState(null);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(false);

    // Modals
    const [createJobModal, setCreateJobModal] = useState(false);
    const [viewApplicationModal, setViewApplicationModal] = useState(null);

    // AI Ranking State
    const [rankingModal, setRankingModal] = useState(false);
    const [rankedCandidates, setRankedCandidates] = useState([]);
    const [jobScores, setJobScores] = useState([]); // All candidates ranked for the current job
    const [rankingLoading, setRankingLoading] = useState(false);
    const [topN, setTopN] = useState(10);
    const [threshold, setThreshold] = useState(0.75);

    const token = localStorage.getItem("userToken");
    const axiosConfig = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    // Form Data State
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        requiredSkills: '',
        departmentID: '',
        salaryRange: '',
        applicationStartDate: new Date().toISOString().substring(0, 10),
        applicationEndDate: ''
    });

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/hr/recruitment/jobs', axiosConfig);
            setJobs(res.data);
        } catch (error) {
            toast.error("Failed to load jobs");
        } finally {
            setLoading(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            const res = await axios.get('/api/hr/departments', axiosConfig);
            setDepartments(res.data);
        } catch (error) {
            console.error("Failed to fetch departments");
        }
    };

    const fetchApplications = async (jobId) => {
        setLoading(true);
        try {
            const res = await axios.get(`/api/hr/recruitment/jobs/${jobId}/applications`, axiosConfig);
            setApplications(res.data);
            setSelectedJobId(jobId);
            setActiveTab('applications');
            
            // Background fetch to get scores and ranks for all applicants
            axios.get(`/api/hr/recruitment/jobs/${jobId}/rank-candidates`, {
                ...axiosConfig,
                params: {
                    top_n: 1000,
                    threshold: 0.0
                }
            }).then(rankRes => {
                setJobScores(rankRes.data.candidates || []);
            }).catch(e => {
                console.error("Failed to fetch silent rankings", e);
            });
        } catch (error) {
            toast.error("Failed to load applications");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
        fetchDepartments();
    }, []);

    const handleRankCandidates = async () => {
        if (!selectedJobId) return;
        setRankingLoading(true);
        try {
            const res = await axios.get(`/api/hr/recruitment/jobs/${selectedJobId}/rank-candidates`, {
                ...axiosConfig,
                params: {
                    top_n: topN,
                    threshold: threshold
                }
            });
            setRankedCandidates(res.data.candidates || []);
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to rank candidates");
            setRankedCandidates([]);
        } finally {
            setRankingLoading(false);
        }
    };

    const handleCreateJob = async (e) => {
        e.preventDefault();
        const payload = {
            Title: formData.title,
            Description: formData.description,
            RequiredSkills: formData.requiredSkills,
            DepartmentID: parseInt(formData.departmentID),
            SalaryRange: formData.salaryRange,
            ApplicationStartDate: new Date(formData.applicationStartDate).toISOString(),
            ApplicationEndDate: new Date(formData.applicationEndDate).toISOString(),
        };

        const loadingToast = toast.loading("Creating job...");
        try {
            await axios.post('/api/hr/recruitment/jobs', payload, axiosConfig);
            toast.success("Job posted successfully!");
            setCreateJobModal(false);
            fetchJobs();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to create job");
        } finally {
            toast.dismiss(loadingToast);
        }
    };

    const handleReviewApplication = async (appId, status) => {
        const loadingToast = toast.loading(`Marking as ${status}...`);
        try {
            await axios.put(`/api/hr/recruitment/applications/${appId}/review`, { status }, axiosConfig);
            toast.success(`Application ${status}!`);
            setViewApplicationModal(null);
            if (selectedJobId) fetchApplications(selectedJobId);
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to review application");
        } finally {
            toast.dismiss(loadingToast);
        }
    };

    const deleteJob = async (jobId) => {
        if (!window.confirm("Are you sure you want to delete this job posting?")) return;
        try {
            await axios.delete(`/api/hr/recruitment/jobs/${jobId}`, axiosConfig);
            toast.success("Job deleted");
            fetchJobs();
        } catch (error) {
            toast.error("Failed to delete job");
        }
    };

    const handleCloseJob = async (job) => {
        if (!window.confirm("Are you sure you want to close this job posting? No more applications will be accepted.")) return;
        const payload = {
            Title: job.title,
            Description: job.description,
            RequiredSkills: job.requiredSkills,
            DepartmentID: job.departmentID,
            SalaryRange: job.salaryRange,
            ApplicationStartDate: job.applicationStartDate,
            ApplicationEndDate: job.applicationEndDate,
            Status: "Closed"
        };
        try {
            await axios.put(`/api/hr/recruitment/jobs/${job.jobID}`, payload, axiosConfig);
            toast.success("Job closed successfully!");
            fetchJobs();
        } catch (error) {
            toast.error("Failed to close job");
        }
    };

    return (
        <div className="w-full">
            <div>
                <header className="flex justify-between items-center mb-8 bg-white p-6 rounded-xl shadow-sm border">
                    <h2 className="text-xl font-bold text-blue-950">Recruitment Management</h2>
                    <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                        <button
                            onClick={() => { setActiveTab('jobs'); setSelectedJobId(null); }}
                            className={`px-4 py-2 rounded-md font-medium transition ${activeTab === 'jobs' ? 'bg-blue-950 text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}
                        >
                            Job Postings
                        </button>
                        {selectedJobId && (
                            <button
                                onClick={() => setActiveTab('applications')}
                                className={`px-4 py-2 rounded-md font-medium transition ${activeTab === 'applications' ? 'bg-blue-950 text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}
                            >
                                Applications Review
                            </button>
                        )}
                    </div>
                </header>

                {loading ? (
                    <div className="text-center py-20 font-bold animate-pulse text-blue-950">Loading data...</div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border p-6">
                        {activeTab === 'jobs' && (
                            <>
                                <div className="flex justify-end mb-4">
                                    <button 
                                        onClick={() => setCreateJobModal(true)}
                                        className="bg-blue-950 text-white px-4 py-2 rounded font-bold hover:bg-blue-900 transition flex items-center gap-2"
                                    >
                                        <i className="fa-solid fa-plus"></i> Post New Job
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {jobs.map(job => (
                                        <div key={job.jobID} className="border rounded-xl p-5 bg-gray-50 flex flex-col justify-between hover:shadow-md transition relative">
                                            <div>
                                                <div className="flex z-10 justify-between items-start mb-2">
                                                    <h3 className="font-bold text-lg text-blue-950 pr-8">{job.title}</h3>
                                                    <div className="absolute top-3 right-3 flex gap-1">
                                                        {job.status !== "Closed" && (
                                                            <button onClick={() => handleCloseJob(job)} title="Close Job" className="text-amber-500 hover:bg-amber-50 p-2 rounded text-sm">
                                                                <i className="fa-solid fa-lock"></i>
                                                            </button>
                                                        )}
                                                        <button onClick={() => deleteJob(job.jobID)} title="Delete Job" className="text-red-500 hover:bg-red-50 p-2 rounded text-sm">
                                                            <i className="fa-solid fa-trash"></i>
                                                        </button>
                                                    </div>
                                                </div>
                                                <p className="text-sm font-semibold text-blue-600 mb-2">{job.department?.departmentName || `Dept #${job.departmentID}`}</p>
                                                <p className="text-xs text-gray-500 line-clamp-2 mb-4">{job.description}</p>
                                                <div className="flex flex-wrap gap-2 mb-4">
                                                    <span className="bg-white border text-[10px] px-2 py-1 rounded font-mono text-gray-500">
                                                        Closes: {new Date(job.applicationEndDate).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => fetchApplications(job.jobID)}
                                                className="w-full bg-blue-50 text-blue-950 border border-blue-200 py-2 rounded font-bold hover:bg-blue-100 transition"
                                            >
                                                View Applications
                                            </button>
                                        </div>
                                    ))}
                                    {jobs.length === 0 && (
                                        <div className="col-span-full py-10 text-center text-gray-400">No job postings found.</div>
                                    )}
                                </div>
                            </>
                        )}

                        {activeTab === 'applications' && (
                            <div>
                                <div className="mb-4 pb-4 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                    <div>
                                        <h2 className="text-lg font-bold text-blue-950">
                                            Applications for the selected job
                                        </h2>
                                        <button onClick={() => setActiveTab('jobs')} className="text-sm text-blue-600 hover:underline mt-1">
                                            &larr; Back to Jobs
                                        </button>
                                    </div>
                                    <button 
                                        onClick={() => { setRankingModal(true); handleRankCandidates(); }}
                                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-indigo-700 transition shadow flex items-center gap-2 whitespace-nowrap"
                                    >
                                        <i className="fa-solid fa-robot"></i> Rank Candidates (AI)
                                    </button>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead className="bg-gray-50 border-b">
                                            <tr>
                                                <th className="p-4 font-bold text-sm">Applicant Name</th>
                                                <th className="p-4 font-bold text-sm">Email</th>
                                                <th className="p-4 font-bold text-sm">Date Applied</th>
                                                <th className="p-4 font-bold text-sm">Status</th>
                                                <th className="p-4 font-bold text-sm text-center">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {applications.map(app => (
                                                <tr key={app.applicationID} className="border-b hover:bg-gray-50">
                                                    <td className="p-4 font-semibold text-blue-950">{app.applicant?.firstName} {app.applicant?.lastName}</td>
                                                    <td className="p-4 text-sm text-gray-600">{app.applicant?.email}</td>
                                                    <td className="p-4 text-sm text-gray-500">{new Date(app.applicationDate).toLocaleDateString()}</td>
                                                    <td className="p-4">
                                                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                                                            app.status === 'Approved' ? 'bg-green-100 text-green-700' :
                                                            app.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                                            'bg-amber-100 text-amber-700'
                                                        }`}>
                                                            {app.status}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 text-center">
                                                        <button 
                                                            onClick={() => setViewApplicationModal(app)}
                                                            className="text-blue-600 hover:bg-blue-50 px-3 py-1 rounded text-sm transition font-semibold"
                                                        >
                                                            Review
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {applications.length === 0 && (
                                                <tr><td colSpan="5" className="p-10 text-center text-gray-400">No applications received yet.</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Create Job Modal */}
            {createJobModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6">
                        <div className="flex justify-between items-center mb-4 border-b pb-4">
                            <h2 className="text-xl font-bold text-blue-950">Post New Job</h2>
                            <button onClick={() => setCreateJobModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl font-bold">&times;</button>
                        </div>
                        <form onSubmit={handleCreateJob} className="flex flex-col gap-3">
                            <div>
                                <label className="text-sm font-semibold text-blue-950">Title</label>
                                <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="border p-2 rounded w-full outline-none focus:ring-1 ring-blue-500" required />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-sm font-semibold text-blue-950">Department</label>
                                    <select value={formData.departmentID} onChange={e => setFormData({...formData, departmentID: e.target.value})} className="border p-2 rounded w-full outline-none focus:ring-1 ring-blue-500" required>
                                        <option value="">Select Dept</option>
                                        {departments.map(d => <option key={d.departmentID} value={d.departmentID}>{d.departmentName}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-blue-950">Salary Range</label>
                                    <input value={formData.salaryRange} onChange={e => setFormData({...formData, salaryRange: e.target.value})} className="border p-2 rounded w-full outline-none focus:ring-1 ring-blue-500" placeholder="e.g. 50k - 70k" />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-blue-950">Required Skills</label>
                                <input value={formData.requiredSkills} onChange={e => setFormData({...formData, requiredSkills: e.target.value})} className="border p-2 rounded w-full outline-none focus:ring-1 ring-blue-500" />
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-blue-950">Description</label>
                                <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="border p-2 rounded w-full h-24 outline-none focus:ring-1 ring-blue-500" required></textarea>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-sm font-semibold text-blue-950">Start Date</label>
                                    <input type="date" value={formData.applicationStartDate} onChange={e => setFormData({...formData, applicationStartDate: e.target.value})} className="border p-2 w-full rounded" required />
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-blue-950">End Date</label>
                                    <input type="date" value={formData.applicationEndDate} onChange={e => setFormData({...formData, applicationEndDate: e.target.value})} className="border p-2 w-full rounded" required />
                                </div>
                            </div>
                            <button type="submit" className="bg-blue-950 text-white py-3 rounded-lg font-bold hover:bg-blue-900 transition mt-2">Publish Job</button>
                        </form>
                    </div>
                </div>
            )}

            {/* AI Ranking Modal */}
            {rankingModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
                        <div className="flex justify-between items-center p-6 border-b">
                            <h2 className="text-xl font-bold text-indigo-950 flex items-center gap-2">
                                <i className="fa-solid fa-robot text-indigo-600"></i> AI Candidate Ranking
                            </h2>
                            <button onClick={() => setRankingModal(false)} className="text-gray-400 hover:text-gray-600 text-3xl leading-none font-bold">&times;</button>
                        </div>
                        
                        <div className="p-6 bg-indigo-50 border-b flex flex-wrap gap-4 items-end">
                            <div>
                                <label className="text-sm font-semibold text-indigo-950 block mb-1">Top N Candidates</label>
                                <input 
                                    type="number" 
                                    min="1" max="50" 
                                    value={topN} 
                                    onChange={e => setTopN(parseInt(e.target.value) || 10)} 
                                    className="border p-2 rounded outline-none focus:ring-2 ring-indigo-500 w-24" 
                                />
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-indigo-950 block mb-1">Threshold (0.0 - 1.0)</label>
                                <input 
                                    type="number" 
                                    step="0.05" min="0" max="1" 
                                    value={threshold} 
                                    onChange={e => setThreshold(parseFloat(e.target.value) || 0)} 
                                    className="border p-2 rounded outline-none focus:ring-2 ring-indigo-500 w-32" 
                                />
                            </div>
                            <button 
                                onClick={handleRankCandidates}
                                disabled={rankingLoading}
                                className="bg-indigo-600 text-white px-4 py-2 rounded font-bold hover:bg-indigo-700 transition disabled:opacity-50"
                            >
                                {rankingLoading ? "Evaluating..." : "Re-rank"}
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            {rankingLoading ? (
                                <div className="py-10 text-center flex flex-col items-center justify-center">
                                    <i className="fa-solid fa-circle-notch fa-spin text-4xl text-indigo-500 mb-4"></i>
                                    <p className="text-indigo-950 font-bold animate-pulse">AI is reading and evaluating CVs...</p>
                                </div>
                            ) : rankedCandidates.length > 0 ? (
                                <div className="flex flex-col gap-4">
                                    {rankedCandidates.map((candidate, index) => (
                                        <div key={candidate.applicant_id} className="border rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-white hover:shadow-md transition">
                                            <div className="flex-shrink-0 w-12 h-12 bg-indigo-100 text-indigo-800 rounded-full flex items-center justify-center font-bold text-lg">
                                                #{index + 1}
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-bold text-lg text-gray-900">{candidate.metadata?.name || 'Unknown Candidate'}</h3>
                                                <p className="text-sm text-gray-600 mt-1"><span className="font-semibold text-gray-800">Skills:</span> {candidate.metadata?.skills || 'N/A'}</p>
                                            </div>
                                            <div className="flex flex-col items-end">
                                                <div className="text-2xl font-black text-indigo-600">
                                                    {Math.round(candidate.similarity * 100)}%
                                                </div>
                                                <p className="text-xs font-semibold text-gray-500 uppercase">Match</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-10 text-center text-gray-500 font-medium">
                                    No candidates met the minimum threshold or job has no applications.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* View/Review Application Modal */}
            {viewApplicationModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 pt-10 pb-10">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl h-full flex flex-col overflow-hidden">
                        <div className="flex justify-between items-center p-4 border-b">
                            <h2 className="text-xl font-bold text-blue-950">Review Application: {viewApplicationModal.applicant?.firstName} {viewApplicationModal.applicant?.lastName}</h2>
                            <button onClick={() => setViewApplicationModal(null)} className="text-gray-400 hover:text-gray-600 text-3xl leading-none font-bold">&times;</button>
                        </div>
                        <div className="flex flex-1 overflow-hidden">
                            {/* Left side: Information and Actions */}
                            <div className="w-1/3 p-6 flex flex-col justify-between border-r bg-gray-50 overflow-y-auto">
                                <div className="flex flex-col gap-6">
                                    <div className="grid grid-cols-1 gap-y-4 text-sm">
                                        <div>
                                            <p className="text-gray-500 text-xs uppercase tracking-wide">Contact</p>
                                            <p className="font-semibold">{viewApplicationModal.applicant?.email}</p>
                                            <p>{viewApplicationModal.applicant?.phone || 'No phone provided'}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 text-xs uppercase tracking-wide">Experience</p>
                                            <p className="font-semibold">{viewApplicationModal.applicant?.experienceYears || 0} years</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 text-xs uppercase tracking-wide">Education</p>
                                            <p className="font-semibold">{viewApplicationModal.applicant?.education || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 text-xs uppercase tracking-wide">Skills</p>
                                            <p className="font-semibold">{viewApplicationModal.applicant?.skills || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 text-xs uppercase tracking-wide">Applied On</p>
                                            <p className="font-semibold">{new Date(viewApplicationModal.applicationDate).toLocaleString()}</p>
                                        </div>
                                        {(() => {
                                            const candidateIdStr = String(viewApplicationModal.applicantID);
                                            const jobScoreIndex = jobScores.findIndex(c => c.applicant_id === candidateIdStr);
                                            const jobScoreInfo = jobScoreIndex !== -1 ? jobScores[jobScoreIndex] : null;
                                            
                                            return (
                                                <>
                                                    <div className="mt-2 bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                                                        <p className="text-indigo-800 text-xs uppercase tracking-wide font-bold mb-1"><i className="fa-solid fa-robot"></i> AI Match Score</p>
                                                        <p className="font-black text-xl text-indigo-600">
                                                            {jobScoreInfo ? `${Math.round(jobScoreInfo.similarity * 100)}%` : 'N/A'}
                                                        </p>
                                                    </div>
                                                    <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                                                        <p className="text-indigo-800 text-xs uppercase tracking-wide font-bold mb-1"><i className="fa-solid fa-trophy"></i> Rank</p>
                                                        <p className="font-black text-xl text-indigo-600">
                                                            {jobScoreIndex !== -1 ? `#${jobScoreIndex + 1} of ${jobScores.length}` : 'N/A'}
                                                        </p>
                                                    </div>
                                                </>
                                            );
                                        })()}
                                    </div>
                                </div>
                                <div className="flex flex-col gap-3 mt-8 pt-6 border-t border-gray-200">
                                    <button 
                                        onClick={() => handleReviewApplication(viewApplicationModal.applicationID, 'Approved')}
                                        className="w-full bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 transition"
                                    >
                                        Approve Candidate
                                    </button>
                                    <button 
                                        onClick={() => handleReviewApplication(viewApplicationModal.applicationID, 'Rejected')}
                                        className="w-full bg-red-600 text-white font-bold py-3 rounded-lg hover:bg-red-700 transition"
                                    >
                                        Reject Application
                                    </button>
                                </div>
                            </div>

                            {/* Right side: CV Viewer iframe */}
                            <div className="w-2/3 bg-gray-100 flex flex-col justify-center items-center">
                                {viewApplicationModal.applicant?.cV_File ? (
                                    <iframe 
                                        src={'http://localhost:5208' + viewApplicationModal.applicant.cV_File} 
                                        className="w-full h-full border-0"
                                        title="CV Document Viewer"
                                    />
                                ) : (
                                    <div className="text-gray-400 font-bold flex flex-col items-center gap-3">
                                        <i className="fa-solid fa-file-excel text-5xl"></i>
                                        <p>No CV Document Provided</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

```

# src\pages\Login\Login.jsx

```jsx
import axios from "axios";
import { useFormik } from "formik";
import { useContext , useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { object, string } from "yup";
import { UserContext } from "../../Contexts/UserContext";


export default function Login() {
   const { setUserToken } = useContext(UserContext);
    const [errorMsg, setErrorMsg] = useState(null);
    const navigate = useNavigate();
    

    // 1. Validation Schema
    const validationSchema = object({
        email: string().required("Email is required").email("Invalid email format"),
        password: string().required("Password is required"),
    });

    async function sendLoginData(values) {
        const loadingToastId = toast.loading("Verifying credentials...");
        try {
            const options = {
                url: "/api/auth/login",
                method: "POST",
                data: values
            };

            const { data } = await axios.request(options);

            // 2. هندلة الاستجابة وتخزين الـ JWT والبيانات
            if (data.accessToken) {
                // تخزين التوكن والمعلومات الأساسية
                
                localStorage.setItem("userToken", data.accessToken);
                localStorage.setItem("userRole", JSON.stringify(data.roles));
                localStorage.setItem("userEmail", values.email);
                setUserToken(data.accessToken)


                toast.success(`Welcome back, `);

                // 3. التوجيه بناءً على الـ Roles في الداتا بيز (Admin, Applicant, Employee)
                const roles = data.roles;

                if (roles.includes("HrManager")) {
                    // توجيه أدهم (الـ HR Admin) إلى لوحة التحكم الخاصة به
                    navigate("/HrDashboard");
                } 
                 else if (roles.includes("Manager")) {
                    // 
                    navigate("/ManagerDashboard");
                }
                 else if (roles.includes("Applicant")) {
                   // 
                    navigate("/ApplicantDashboard");
                }
                
                 else if (roles.includes("Employee")) {
                    // توجيه الموظفين العاديين
                    navigate("/EmployeeDashboard");
                } else {
                    // توجيه افتراضي في حالة عدم وجود دور محدد
                    navigate("/");
                }
            }
        } catch (error) {
            // هندلة أخطاء الـ Login (بيانات خطأ أو مشكلة في السيرفر)
            const message = error.response?.data?.message || "Invalid Email or Password.";
            toast.error(message);
            setErrorMsg(message);
        } finally {
            toast.dismiss(loadingToastId);
        }
    }

    const formik = useFormik({
        initialValues: {
            email: "",
            password: "",
        },
        validationSchema,
        onSubmit: sendLoginData
    });

    return (
        <div className="max-w-md mx-auto py-20 px-4">
            <div className="text-center mb-10">
                <h1 className="text-3xl text-blue-950 font-bold">
                    <i className="fa-solid fa-right-to-bracket me-2"></i> HR System Login
                </h1>
                <p className="text-gray-500 mt-2">Enter your credentials to access your portal</p>
            </div>

            <form className="flex flex-col gap-5" onSubmit={formik.handleSubmit}>
                {/* Email Field */}
                <div className="flex flex-col gap-1">
                    <label className="text-sm font-semibold text-blue-950">Email Address</label>
                    <input
                        className="border p-3 rounded-lg focus:ring-2 focus:ring-blue-950 outline-none transition-all"
                        type="email"
                        placeholder="example@gmail.com"
                        {...formik.getFieldProps("email")}
                    />
                    {formik.errors.email && formik.touched.email && (
                        <p className="text-red-600 text-xs font-bold mt-1">*{formik.errors.email}</p>
                    )}
                </div>

                {/* Password Field */}
                <div className="flex flex-col gap-1">
                    <label className="text-sm font-semibold text-blue-950">Password</label>
                    <input
                        className="border p-3 rounded-lg focus:ring-2 focus:ring-blue-950 outline-none transition-all"
                        type="password"
                        placeholder="••••••••"
                        {...formik.getFieldProps("password")}
                    />
                    {formik.errors.password && formik.touched.password && (
                        <p className="text-red-600 text-xs font-bold mt-1">*{formik.errors.password}</p>
                    )}
                </div>

                {/* Submit Button */}
                <button
                    className="bg-blue-950 text-white py-3 rounded-lg font-bold mt-4 hover:bg-blue-900 transition-all shadow-lg active:scale-95 disabled:bg-gray-400"
                    type="submit"
                    disabled={formik.isSubmitting}
                >
                    {formik.isSubmitting ? "Checking..." : "Login"}
                </button>
            </form>

            {errorMsg && (
                <div className="mt-6 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-center font-bold text-sm">
                    {errorMsg}
                </div>
            )}

            <div className="mt-8 text-center text-sm text-gray-500">
                Are you an applicant?
                <span
                    className="text-blue-950 font-bold cursor-pointer hover:underline ms-1"
                    onClick={() => navigate("/Signup")}
                >
                    Create an account
                </span>
            </div>
        </div>
    );
}



```

# src\pages\ManagerDashboard\ManagerDashboard.jsx

```jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function ManagerDashboard() {
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(false);

    // Data States
    const [personalInfo, setPersonalInfo] = useState(null);
    const [compensation, setCompensation] = useState(null);
    const [subordinates, setSubordinates] = useState([]);
    const [myTasks, setMyTasks] = useState([]);
    const [myRequests, setMyRequests] = useState([]);

    const token = localStorage.getItem("userToken");
    const axiosConfig = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const [infoRes, compRes, subRes, tasksRes, reqRes] = await Promise.all([
                axios.get('/api/profile/personal-info', axiosConfig).catch(() => ({ data: null })),
                axios.get('/api/profile/compensation', axiosConfig).catch(() => ({ data: null })),
                axios.get('/api/profile/subordinates', axiosConfig).catch(() => ({ data: [] })),
                axios.get('/api/tasks', axiosConfig).catch(() => ({ data: [] })),
                axios.get('/api/self-service/my-requests', axiosConfig).catch(() => ({ data: [] }))
            ]);
            setPersonalInfo(infoRes.data);
            setCompensation(compRes.data);
            setSubordinates(subRes.data);
            setMyTasks(tasksRes.data);
            setMyRequests(reqRes.data);
        } catch (error) {
            toast.error("Failed to load dashboard data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchData();
    }, [token]);

    // ==== TASK CREATION ====
    const handleCreateTask = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        const data = {
            taskName: formData.get('taskName'),
            description: formData.get('description'),
            employeeID: parseInt(formData.get('employeeId'))
        };

        try {
            await axios.post('/api/tasks', data, axiosConfig);
            toast.success("Task assigned successfully!");
            e.target.reset();
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to assign task");
        }
    };

    // ==== REQUEST CREATION ====
    const handleCreateRequest = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = {
            requestType: formData.get('requestType'),
            description: formData.get('description'),
            requestedAmount: formData.get('requestedAmount') ? parseFloat(formData.get('requestedAmount')) : null,
            startDate: formData.get('startDate') || null,
            endDate: formData.get('endDate') || null,
            attachmentUrl: null // Not handling uploads here for simplicity unless requested
        };

        try {
            await axios.post('/api/self-service', data, axiosConfig);
            toast.success("Request submitted successfully!");
            e.target.reset();
            fetchData(); // refresh list
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to submit request.");
        }
    };

    return (
        <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header */}
                <header className="bg-white/80 backdrop-blur-md rounded-2xl p-6 flex flex-col md:flex-row justify-between items-center shadow-sm border border-gray-100">
                    <div>
                        <h1 className="text-3xl font-extrabold text-blue-950 tracking-tight">Manager Dashboard</h1>
                        <p className="text-gray-500 mt-1">Manage your team, track tasks, and submit self-service requests</p>
                    </div>
                    <div className="flex bg-gray-100 p-1.5 rounded-xl mt-4 md:mt-0 shadow-inner">
                        {['overview', 'tasks', 'requests'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-6 py-2.5 rounded-lg font-bold text-sm capitalize transition-all duration-300 ${
                                    activeTab === tab 
                                    ? 'bg-blue-950 text-white shadow-md' 
                                    : 'text-gray-600 hover:bg-gray-200'
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </header>

                {loading ? (
                    <div className="flex items-center justify-center p-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-950"></div>
                    </div>
                ) : (
                    <>
                        {/* OVERVIEW TAB */}
                        {activeTab === 'overview' && personalInfo && compensation && (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in-up">
                                {/* Profile Card */}
                                <div className="bg-white lg:col-span-1 rounded-2xl p-6 shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-lg transition">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform duration-500"></div>
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="w-16 h-16 bg-gradient-to-tr from-blue-900 to-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-md">
                                            {personalInfo.firstName?.charAt(0)}{personalInfo.lastName?.charAt(0)}
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold text-gray-800">{personalInfo.firstName} {personalInfo.lastName}</h2>
                                            <p className="text-blue-600 font-medium text-sm">{compensation.jobTitle}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center bg-gray-50 p-3 rounded-xl">
                                            <span className="text-gray-500 text-sm"><i className="fa-solid fa-envelope mr-2"></i>Email</span>
                                            <span className="font-semibold text-gray-800 text-sm truncate max-w-[150px]">{personalInfo.email}</span>
                                        </div>
                                        <div className="flex justify-between items-center bg-gray-50 p-3 rounded-xl">
                                            <span className="text-gray-500 text-sm"><i className="fa-solid fa-phone mr-2"></i>Phone</span>
                                            <span className="font-semibold text-gray-800 text-sm">{personalInfo.phone || 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between items-center bg-gray-50 p-3 rounded-xl">
                                            <span className="text-gray-500 text-sm"><i className="fa-solid fa-building mr-2"></i>Status</span>
                                            <span className="font-semibold text-green-600 bg-green-50 px-2 py-1 rounded text-xs">{compensation.status}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Quick Stats */}
                                <div className="lg:col-span-2 grid grid-cols-2 gap-6">
                                    <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-2xl p-6 text-white shadow-md flex justify-between items-center hover:shadow-lg transition transform hover:-translate-y-1">
                                        <div>
                                            <p className="text-indigo-100 font-medium">My Subordinates</p>
                                            <h3 className="text-4xl font-black mt-2">{subordinates.length}</h3>
                                        </div>
                                        <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center text-2xl backdrop-blur-sm">
                                            <i className="fa-solid fa-users"></i>
                                        </div>
                                    </div>
                                    <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-2xl p-6 text-white shadow-md flex justify-between items-center hover:shadow-lg transition transform hover:-translate-y-1">
                                        <div>
                                            <p className="text-emerald-100 font-medium">Pending Tasks</p>
                                            <h3 className="text-4xl font-black mt-2">{myTasks.filter(t => t.status === 'Pending').length}</h3>
                                        </div>
                                        <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center text-2xl backdrop-blur-sm">
                                            <i className="fa-solid fa-list-check"></i>
                                        </div>
                                    </div>
                                    <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-md lg:col-span-2 flex items-center justify-between hover:shadow-lg transition transform hover:-translate-y-1">
                                         <div>
                                            <p className="text-orange-100 font-medium text-lg">Your Current Salary</p>
                                            <h3 className="text-3xl font-black mt-1">${compensation.salary?.toLocaleString() || '0.00'}</h3>
                                         </div>
                                         <div className="text-5xl opacity-50"><i className="fa-solid fa-sack-dollar"></i></div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TASKS TAB */}
                        {activeTab === 'tasks' && (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in-up">
                                {/* Create Task Form */}
                                <div className="lg:col-span-1">
                                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-6">
                                        <h3 className="text-lg font-bold text-blue-950 mb-4 flex items-center gap-2">
                                            <i className="fa-solid fa-plus-circle text-blue-600"></i> Assign New Task
                                        </h3>
                                        <form onSubmit={handleCreateTask} className="flex flex-col gap-4">
                                            <div>
                                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Task Name</label>
                                                <input name="taskName" required className="w-full mt-1 border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-gray-50 focus:bg-white" placeholder="e.g., Q3 Report" />
                                            </div>
                                            <div>
                                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Description</label>
                                                <textarea name="description" rows="3" className="w-full mt-1 border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-gray-50 focus:bg-white" placeholder="Task details..."></textarea>
                                            </div>
                                            <div>
                                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Assign To</label>
                                                <select name="employeeId" required className="w-full mt-1 border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-gray-50 focus:bg-white cursor-pointer">
                                                    <option value="">-- Select Subordinate --</option>
                                                    {subordinates.map(sub => (
                                                        <option key={sub.employeeID} value={sub.employeeID}>{sub.firstName} {sub.lastName}</option>
                                                    ))}
                                                </select>
                                                {subordinates.length === 0 && <p className="text-xs text-red-500 mt-1">You have no subordinates.</p>}
                                            </div>
                                            <button type="submit" disabled={subordinates.length === 0} className="mt-2 w-full bg-blue-600 text-white font-bold py-3 rounded-lg shadow hover:bg-blue-700 active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed">
                                                Assign Task
                                            </button>
                                        </form>
                                    </div>
                                </div>

                                {/* Task List */}
                                <div className="lg:col-span-2">
                                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 h-full">
                                        <h3 className="text-lg font-bold text-blue-950 mb-4 flex items-center gap-2">
                                            <i className="fa-solid fa-bars-progress text-blue-600"></i> Assigned Tasks
                                        </h3>
                                        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                                            {myTasks.length === 0 ? (
                                                <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                                    <i className="fa-solid fa-clipboard-list text-4xl text-gray-300 mb-2"></i>
                                                    <p className="text-gray-500 font-medium">No tasks assigned yet.</p>
                                                </div>
                                            ) : (
                                                myTasks.map(task => (
                                                    <div key={task.taskID} className="bg-white border rounded-xl p-4 hover:shadow-md transition">
                                                        <div className="flex justify-between items-start mb-2">
                                                            <div>
                                                                <h4 className="font-bold text-blue-950 text-lg">{task.taskName}</h4>
                                                                <p className="text-xs text-gray-500 mt-0.5">Assigned to: <span className="font-semibold text-gray-700">{task.employeeName}</span></p>
                                                            </div>
                                                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                                task.status === 'Submitted' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                                                            }`}>
                                                                {task.status}
                                                            </span>
                                                        </div>
                                                        <p className="text-gray-600 text-sm mt-3">{task.description}</p>
                                                        <div className="flex justify-between items-center mt-4 pt-3 border-t border-gray-100">
                                                            <span className="text-xs text-gray-400"><i className="fa-regular fa-clock mr-1"></i> {new Date(task.createdAt).toLocaleDateString()}</span>
                                                            {task.submittedAt && <span className="text-xs font-medium text-emerald-600"><i className="fa-solid fa-check-double mr-1"></i> Submitted {new Date(task.submittedAt).toLocaleDateString()}</span>}
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* REQUESTS TAB */}
                        {activeTab === 'requests' && (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in-up">
                                <div className="lg:col-span-1">
                                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-6">
                                        <h3 className="text-lg font-bold text-blue-950 mb-4 flex items-center gap-2">
                                            <i className="fa-solid fa-paper-plane text-blue-600"></i> New Request
                                        </h3>
                                        <form onSubmit={handleCreateRequest} className="flex flex-col gap-4">
                                            <div>
                                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Type</label>
                                                <select name="requestType" required className="w-full mt-1 border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-gray-50 focus:bg-white text-sm">
                                                    <option value="Vacation">Vacation</option>
                                                    <option value="Cash Loan">Cash Loan</option>
                                                    <option value="Cash Advance">Cash Advance</option>
                                                    <option value="Late Attendance">Late Attendance</option>
                                                    <option value="Mission">Mission</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Description / Reason</label>
                                                <textarea name="description" required rows="2" className="w-full mt-1 border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-gray-50 focus:bg-white text-sm"></textarea>
                                            </div>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div>
                                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Start Date</label>
                                                    <input type="date" name="startDate" className="w-full mt-1 border border-gray-200 p-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-blue-500" />
                                                </div>
                                                <div>
                                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">End Date</label>
                                                    <input type="date" name="endDate" className="w-full mt-1 border border-gray-200 p-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-blue-500" />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Amount (If Loan)</label>
                                                <input type="number" name="requestedAmount" step="0.01" className="w-full mt-1 border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-gray-50 focus:bg-white text-sm" placeholder="e.g. 500.00" />
                                            </div>
                                            
                                            <button type="submit" className="mt-2 w-full bg-blue-950 text-white font-bold py-3 rounded-lg shadow hover:bg-blue-900 active:scale-95 transition">
                                                Submit Request
                                            </button>
                                        </form>
                                    </div>
                                </div>

                                <div className="lg:col-span-2">
                                     <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 h-full">
                                        <h3 className="text-lg font-bold text-blue-950 mb-4 flex items-center gap-2">
                                            <i className="fa-solid fa-clock-rotate-left text-blue-600"></i> My Requests History
                                        </h3>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left border-collapse">
                                                <thead>
                                                    <tr className="bg-gray-50 border-b">
                                                        <th className="p-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Type</th>
                                                        <th className="p-3 text-xs font-bold text-gray-500 uppercase tracking-wider hidden md:table-cell">Dates</th>
                                                        <th className="p-3 text-xs font-bold text-gray-500 uppercase tracking-wider hidden sm:table-cell">Amount</th>
                                                        <th className="p-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                                        <th className="p-3 text-xs font-bold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Submitted</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-100">
                                                    {myRequests.map(req => (
                                                        <tr key={req.requestID} className="hover:bg-gray-50/50 transition">
                                                            <td className="p-3">
                                                                <div className="font-bold text-blue-950 text-sm">{req.requestType}</div>
                                                                <div className="text-xs text-gray-500 truncate max-w-[120px]">{req.description}</div>
                                                            </td>
                                                            <td className="p-3 text-sm text-gray-600 hidden md:table-cell whitespace-nowrap">
                                                                {req.startDate ? new Date(req.startDate).toLocaleDateString() : '-'} 
                                                                {req.endDate ? ` to ${new Date(req.endDate).toLocaleDateString()}` : ''}
                                                            </td>
                                                            <td className="p-3 font-medium text-sm text-gray-700 hidden sm:table-cell">
                                                                {req.requestedAmount ? `$${req.requestedAmount.toLocaleString()}` : '-'}
                                                            </td>
                                                            <td className="p-3">
                                                                <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                                                                    req.status === 'Approved' ? 'bg-green-100 text-green-700 border border-green-200' :
                                                                    req.status === 'Rejected' ? 'bg-red-100 text-red-700 border border-red-200' :
                                                                    'bg-amber-100 text-amber-700 border border-amber-200'
                                                                }`}>
                                                                    {req.status}
                                                                </span>
                                                            </td>
                                                            <td className="p-3 text-xs text-gray-400 hidden lg:table-cell">
                                                                {new Date(req.createdAt).toLocaleDateString()}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                            {myRequests.length === 0 && (
                                                <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-200 mt-4">
                                                    <i className="fa-solid fa-folder-open text-4xl text-gray-300 mb-2"></i>
                                                    <p className="text-gray-500 font-medium">You haven't submitted any requests yet.</p>
                                                </div>
                                            )}
                                        </div>
                                     </div>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

```

# src\pages\Signup\Signup.jsx

```jsx
import axios from "axios";
import { useFormik } from "formik";
import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { object, string, number, mixed } from "yup";

export default function Signup() {
    const [errorMsg, setErrorMsg] = useState(null);
    const navigate = useNavigate();

    // 1. Validation Schema: Matches your Swagger requirements exactly
    const validationSchema = object({
        firstName: string().required("First Name is required"),
        lastName: string().required("Last Name is required"),
        email: string().required("Email is required").email("Invalid email format"),
        phone: string().required("Phone is required"),
        skills: string().required("Please enter your skills"),
        experienceYears: number().required("Required").min(0, "Must be 0 or more"),
        education: string().required("Education background is required"),
        cvFile: mixed().required("CV Document is required"),
        password: string().required("Password is required").min(8, "Minimum 8 characters"),
    });

    // 2. Submit Function: Connects to your specific backend port
    async function sendRegisterData(values) {
        const loadingToastId = toast.loading("Creating your profile...");
        try {
            const formData = new FormData();
            Object.keys(values).forEach(key => {
                if (values[key] !== null && values[key] !== undefined && key !== 'cvFile') {
                    formData.append(key, values[key]);
                }
            });
            if (values.cvFile) {
                formData.append('CvFile', values.cvFile);
            }

            const options = {
                url: "/api/auth/register",
                method: "POST",
                data: formData,
                headers: { "Content-Type": "multipart/form-data" }
            };

            const { data } = await axios.request(options);

            // 3. JWT Handling: Saving the token the backend sends back
            if (data.accessToken) {
                localStorage.setItem("userToken", data.accessToken);
                localStorage.setItem("userRole", JSON.stringify(data.roles));
                localStorage.setItem("applicantId", data.applicantId);

                toast.success("Registration Successful!");

                // Navigate to Login after success
                setTimeout(() => {
                    navigate("/Login");
                }, 2000);
            }
        } catch (error) {
            // Error handling: captures CORS issues or duplicate emails
            const message = error.response?.data?.message || "Connection failed. Ensure backend is running and CORS is enabled.";
            toast.error(message);
            setErrorMsg(message);
        } finally {
            toast.dismiss(loadingToastId);
        }
    }

    const formik = useFormik({
        initialValues: {
            firstName: "",
            lastName: "",
            email: "",
            phone: "",
            skills: "",
            experienceYears: 0,
            education: "",
            cvFile: null,
            password: "",
        },
        validationSchema,
        onSubmit: sendRegisterData
    });

    return (
        <div className="max-w-2xl mx-auto py-10 px-4">
            <div className="text-center mb-8">
                <h1 className="text-3xl text-blue-950 font-bold">Applicant Registration</h1>
                <p className="text-gray-500 mt-2">Join the HR System</p>
            </div>

            <form className="grid grid-cols-1 md:grid-cols-2 gap-5" onSubmit={formik.handleSubmit}>
                {/* Identity */}
                <div className="flex flex-col gap-1">
                    <label className="text-sm font-semibold text-blue-950">First Name</label>
                    <input className="border p-2 rounded focus:ring-1 focus:ring-blue-950 outline-none" type="text" {...formik.getFieldProps("firstName")} />
                    {formik.errors.firstName && formik.touched.firstName && <p className="text-red-600 text-xs">*{formik.errors.firstName}</p>}
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-sm font-semibold text-blue-950">Last Name</label>
                    <input className="border p-2 rounded focus:ring-1 focus:ring-blue-950 outline-none" type="text" {...formik.getFieldProps("lastName")} />
                    {formik.errors.lastName && formik.touched.lastName && <p className="text-red-600 text-xs">*{formik.errors.lastName}</p>}
                </div>

                {/* Contact */}
                <div className="flex flex-col gap-1">
                    <label className="text-sm font-semibold text-blue-950">Email</label>
                    <input className="border p-2 rounded focus:ring-1 focus:ring-blue-950 outline-none" type="email" {...formik.getFieldProps("email")} />
                    {formik.errors.email && formik.touched.email && <p className="text-red-600 text-xs">*{formik.errors.email}</p>}
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-sm font-semibold text-blue-950">Phone</label>
                    <input className="border p-2 rounded focus:ring-1 focus:ring-blue-950 outline-none" type="text" {...formik.getFieldProps("phone")} />
                    {formik.errors.phone && formik.touched.phone && <p className="text-red-600 text-xs">*{formik.errors.phone}</p>}
                </div>

                {/* Professional Data */}
                <div className="md:col-span-2 flex flex-col gap-1">
                    <label className="text-sm font-semibold text-blue-950">Skills</label>
                    <input className="border p-2 rounded focus:ring-1 focus:ring-blue-950 outline-none" type="text" placeholder="e.g., React, .NET, SQL" {...formik.getFieldProps("skills")} />
                    {formik.errors.skills && formik.touched.skills && <p className="text-red-600 text-xs">*{formik.errors.skills}</p>}
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-sm font-semibold text-blue-950">Experience Years</label>
                    <input className="border p-2 rounded focus:ring-1 focus:ring-blue-950 outline-none" type="number" {...formik.getFieldProps("experienceYears")} />
                    {formik.errors.experienceYears && formik.touched.experienceYears && <p className="text-red-600 text-xs">*{formik.errors.experienceYears}</p>}
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-sm font-semibold text-blue-950">Education</label>
                    <input className="border p-2 rounded focus:ring-1 focus:ring-blue-950 outline-none" type="text" {...formik.getFieldProps("education")} />
                    {formik.errors.education && formik.touched.education && <p className="text-red-600 text-xs">*{formik.errors.education}</p>}
                </div>

                <div className="md:col-span-2 flex flex-col gap-1">
                    <label className="text-sm font-semibold text-blue-950">CV Document (.pdf, .doc, .docx)</label>
                    <input 
                        className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 border p-2 rounded focus:ring-1 focus:ring-blue-950 outline-none w-full" 
                        type="file" 
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => {
                            if (e.target.files && e.target.files.length > 0) {
                                formik.setFieldValue("cvFile", e.target.files[0]);
                            }
                        }}
                    />
                    {formik.errors.cvFile && formik.touched.cvFile && <p className="text-red-600 text-xs">*{formik.errors.cvFile}</p>}
                </div>

                {/* Password */}
                <div className="md:col-span-2 flex flex-col gap-1">
                    <label className="text-sm font-semibold text-blue-950">Password</label>
                    <input className="border p-2 rounded focus:ring-1 focus:ring-blue-950 outline-none" type="password" {...formik.getFieldProps("password")} />
                    {formik.errors.password && formik.touched.password && <p className="text-red-600 text-xs">*{formik.errors.password}</p>}
                </div>

                <button
                    className="md:col-span-2 bg-blue-950 text-white py-3 rounded font-bold mt-4 hover:bg-blue-900 transition-all shadow-md active:scale-95"
                    type="submit"
                >
                    Sign Up
                </button>
            </form>

            {errorMsg && <p className="text-red-600 text-center mt-4 font-bold">*{errorMsg}</p>}
        </div>
    );
}
```

# vite.config.js

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'


// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(),],
  server: {
    proxy: {
      '/api': {
        target: 'https://localhost:7184',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})

```

