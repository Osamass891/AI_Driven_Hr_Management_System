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
