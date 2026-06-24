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