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
