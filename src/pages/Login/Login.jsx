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


