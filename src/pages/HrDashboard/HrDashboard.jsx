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