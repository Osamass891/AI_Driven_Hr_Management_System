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
