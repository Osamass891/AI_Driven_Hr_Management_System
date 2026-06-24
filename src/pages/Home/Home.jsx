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
