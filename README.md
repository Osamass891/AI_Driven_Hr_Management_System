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
