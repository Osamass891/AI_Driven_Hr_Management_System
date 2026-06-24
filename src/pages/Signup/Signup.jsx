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