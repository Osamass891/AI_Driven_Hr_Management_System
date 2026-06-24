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