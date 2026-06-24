import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function HrRecruitment() {
    const [activeTab, setActiveTab] = useState('jobs');
    const [jobs, setJobs] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [selectedJobId, setSelectedJobId] = useState(null);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(false);

    // Modals
    const [createJobModal, setCreateJobModal] = useState(false);
    const [viewApplicationModal, setViewApplicationModal] = useState(null);

    // AI Ranking State
    const [rankingModal, setRankingModal] = useState(false);
    const [rankedCandidates, setRankedCandidates] = useState([]);
    const [jobScores, setJobScores] = useState([]); // All candidates ranked for the current job
    const [rankingLoading, setRankingLoading] = useState(false);
    const [topN, setTopN] = useState(10);
    const [threshold, setThreshold] = useState(0.75);

    const token = localStorage.getItem("userToken");
    const axiosConfig = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    // Form Data State
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        requiredSkills: '',
        departmentID: '',
        salaryRange: '',
        applicationStartDate: new Date().toISOString().substring(0, 10),
        applicationEndDate: ''
    });

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/hr/recruitment/jobs', axiosConfig);
            setJobs(res.data);
        } catch (error) {
            toast.error("Failed to load jobs");
        } finally {
            setLoading(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            const res = await axios.get('/api/hr/departments', axiosConfig);
            setDepartments(res.data);
        } catch (error) {
            console.error("Failed to fetch departments");
        }
    };

    const fetchApplications = async (jobId) => {
        setLoading(true);
        try {
            const res = await axios.get(`/api/hr/recruitment/jobs/${jobId}/applications`, axiosConfig);
            setApplications(res.data);
            setSelectedJobId(jobId);
            setActiveTab('applications');
            
            // Background fetch to get scores and ranks for all applicants
            axios.get(`/api/hr/recruitment/jobs/${jobId}/rank-candidates`, {
                ...axiosConfig,
                params: {
                    top_n: 1000,
                    threshold: 0.0
                }
            }).then(rankRes => {
                setJobScores(rankRes.data.candidates || []);
            }).catch(e => {
                console.error("Failed to fetch silent rankings", e);
            });
        } catch (error) {
            toast.error("Failed to load applications");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
        fetchDepartments();
    }, []);

    const handleRankCandidates = async () => {
        if (!selectedJobId) return;
        setRankingLoading(true);
        try {
            const res = await axios.get(`/api/hr/recruitment/jobs/${selectedJobId}/rank-candidates`, {
                ...axiosConfig,
                params: {
                    top_n: topN,
                    threshold: threshold
                }
            });
            setRankedCandidates(res.data.candidates || []);
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to rank candidates");
            setRankedCandidates([]);
        } finally {
            setRankingLoading(false);
        }
    };

    const handleCreateJob = async (e) => {
        e.preventDefault();
        const payload = {
            Title: formData.title,
            Description: formData.description,
            RequiredSkills: formData.requiredSkills,
            DepartmentID: parseInt(formData.departmentID),
            SalaryRange: formData.salaryRange,
            ApplicationStartDate: new Date(formData.applicationStartDate).toISOString(),
            ApplicationEndDate: new Date(formData.applicationEndDate).toISOString(),
        };

        const loadingToast = toast.loading("Creating job...");
        try {
            await axios.post('/api/hr/recruitment/jobs', payload, axiosConfig);
            toast.success("Job posted successfully!");
            setCreateJobModal(false);
            fetchJobs();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to create job");
        } finally {
            toast.dismiss(loadingToast);
        }
    };

    const handleReviewApplication = async (appId, status) => {
        const loadingToast = toast.loading(`Marking as ${status}...`);
        try {
            await axios.put(`/api/hr/recruitment/applications/${appId}/review`, { status }, axiosConfig);
            toast.success(`Application ${status}!`);
            setViewApplicationModal(null);
            if (selectedJobId) fetchApplications(selectedJobId);
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to review application");
        } finally {
            toast.dismiss(loadingToast);
        }
    };

    const deleteJob = async (jobId) => {
        if (!window.confirm("Are you sure you want to delete this job posting?")) return;
        try {
            await axios.delete(`/api/hr/recruitment/jobs/${jobId}`, axiosConfig);
            toast.success("Job deleted");
            fetchJobs();
        } catch (error) {
            toast.error("Failed to delete job");
        }
    };

    const handleCloseJob = async (job) => {
        if (!window.confirm("Are you sure you want to close this job posting? No more applications will be accepted.")) return;
        const payload = {
            Title: job.title,
            Description: job.description,
            RequiredSkills: job.requiredSkills,
            DepartmentID: job.departmentID,
            SalaryRange: job.salaryRange,
            ApplicationStartDate: job.applicationStartDate,
            ApplicationEndDate: job.applicationEndDate,
            Status: "Closed"
        };
        try {
            await axios.put(`/api/hr/recruitment/jobs/${job.jobID}`, payload, axiosConfig);
            toast.success("Job closed successfully!");
            fetchJobs();
        } catch (error) {
            toast.error("Failed to close job");
        }
    };

    return (
        <div className="w-full">
            <div>
                <header className="flex justify-between items-center mb-8 bg-white p-6 rounded-xl shadow-sm border">
                    <h2 className="text-xl font-bold text-blue-950">Recruitment Management</h2>
                    <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                        <button
                            onClick={() => { setActiveTab('jobs'); setSelectedJobId(null); }}
                            className={`px-4 py-2 rounded-md font-medium transition ${activeTab === 'jobs' ? 'bg-blue-950 text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}
                        >
                            Job Postings
                        </button>
                        {selectedJobId && (
                            <button
                                onClick={() => setActiveTab('applications')}
                                className={`px-4 py-2 rounded-md font-medium transition ${activeTab === 'applications' ? 'bg-blue-950 text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}
                            >
                                Applications Review
                            </button>
                        )}
                    </div>
                </header>

                {loading ? (
                    <div className="text-center py-20 font-bold animate-pulse text-blue-950">Loading data...</div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border p-6">
                        {activeTab === 'jobs' && (
                            <>
                                <div className="flex justify-end mb-4">
                                    <button 
                                        onClick={() => setCreateJobModal(true)}
                                        className="bg-blue-950 text-white px-4 py-2 rounded font-bold hover:bg-blue-900 transition flex items-center gap-2"
                                    >
                                        <i className="fa-solid fa-plus"></i> Post New Job
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {jobs.map(job => (
                                        <div key={job.jobID} className="border rounded-xl p-5 bg-gray-50 flex flex-col justify-between hover:shadow-md transition relative">
                                            <div>
                                                <div className="flex z-10 justify-between items-start mb-2">
                                                    <h3 className="font-bold text-lg text-blue-950 pr-8">{job.title}</h3>
                                                    <div className="absolute top-3 right-3 flex gap-1">
                                                        {job.status !== "Closed" && (
                                                            <button onClick={() => handleCloseJob(job)} title="Close Job" className="text-amber-500 hover:bg-amber-50 p-2 rounded text-sm">
                                                                <i className="fa-solid fa-lock"></i>
                                                            </button>
                                                        )}
                                                        <button onClick={() => deleteJob(job.jobID)} title="Delete Job" className="text-red-500 hover:bg-red-50 p-2 rounded text-sm">
                                                            <i className="fa-solid fa-trash"></i>
                                                        </button>
                                                    </div>
                                                </div>
                                                <p className="text-sm font-semibold text-blue-600 mb-2">{job.department?.departmentName || `Dept #${job.departmentID}`}</p>
                                                <p className="text-xs text-gray-500 line-clamp-2 mb-4">{job.description}</p>
                                                <div className="flex flex-wrap gap-2 mb-4">
                                                    <span className="bg-white border text-[10px] px-2 py-1 rounded font-mono text-gray-500">
                                                        Closes: {new Date(job.applicationEndDate).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => fetchApplications(job.jobID)}
                                                className="w-full bg-blue-50 text-blue-950 border border-blue-200 py-2 rounded font-bold hover:bg-blue-100 transition"
                                            >
                                                View Applications
                                            </button>
                                        </div>
                                    ))}
                                    {jobs.length === 0 && (
                                        <div className="col-span-full py-10 text-center text-gray-400">No job postings found.</div>
                                    )}
                                </div>
                            </>
                        )}

                        {activeTab === 'applications' && (
                            <div>
                                <div className="mb-4 pb-4 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                    <div>
                                        <h2 className="text-lg font-bold text-blue-950">
                                            Applications for the selected job
                                        </h2>
                                        <button onClick={() => setActiveTab('jobs')} className="text-sm text-blue-600 hover:underline mt-1">
                                            &larr; Back to Jobs
                                        </button>
                                    </div>
                                    <button 
                                        onClick={() => { setRankingModal(true); handleRankCandidates(); }}
                                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-indigo-700 transition shadow flex items-center gap-2 whitespace-nowrap"
                                    >
                                        <i className="fa-solid fa-robot"></i> Rank Candidates (AI)
                                    </button>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead className="bg-gray-50 border-b">
                                            <tr>
                                                <th className="p-4 font-bold text-sm">Applicant Name</th>
                                                <th className="p-4 font-bold text-sm">Email</th>
                                                <th className="p-4 font-bold text-sm">Date Applied</th>
                                                <th className="p-4 font-bold text-sm">Status</th>
                                                <th className="p-4 font-bold text-sm text-center">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {applications.map(app => (
                                                <tr key={app.applicationID} className="border-b hover:bg-gray-50">
                                                    <td className="p-4 font-semibold text-blue-950">{app.applicant?.firstName} {app.applicant?.lastName}</td>
                                                    <td className="p-4 text-sm text-gray-600">{app.applicant?.email}</td>
                                                    <td className="p-4 text-sm text-gray-500">{new Date(app.applicationDate).toLocaleDateString()}</td>
                                                    <td className="p-4">
                                                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                                                            app.status === 'Approved' ? 'bg-green-100 text-green-700' :
                                                            app.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                                            'bg-amber-100 text-amber-700'
                                                        }`}>
                                                            {app.status}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 text-center">
                                                        <button 
                                                            onClick={() => setViewApplicationModal(app)}
                                                            className="text-blue-600 hover:bg-blue-50 px-3 py-1 rounded text-sm transition font-semibold"
                                                        >
                                                            Review
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {applications.length === 0 && (
                                                <tr><td colSpan="5" className="p-10 text-center text-gray-400">No applications received yet.</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Create Job Modal */}
            {createJobModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6">
                        <div className="flex justify-between items-center mb-4 border-b pb-4">
                            <h2 className="text-xl font-bold text-blue-950">Post New Job</h2>
                            <button onClick={() => setCreateJobModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl font-bold">&times;</button>
                        </div>
                        <form onSubmit={handleCreateJob} className="flex flex-col gap-3">
                            <div>
                                <label className="text-sm font-semibold text-blue-950">Title</label>
                                <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="border p-2 rounded w-full outline-none focus:ring-1 ring-blue-500" required />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-sm font-semibold text-blue-950">Department</label>
                                    <select value={formData.departmentID} onChange={e => setFormData({...formData, departmentID: e.target.value})} className="border p-2 rounded w-full outline-none focus:ring-1 ring-blue-500" required>
                                        <option value="">Select Dept</option>
                                        {departments.map(d => <option key={d.departmentID} value={d.departmentID}>{d.departmentName}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-blue-950">Salary Range</label>
                                    <input value={formData.salaryRange} onChange={e => setFormData({...formData, salaryRange: e.target.value})} className="border p-2 rounded w-full outline-none focus:ring-1 ring-blue-500" placeholder="e.g. 50k - 70k" />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-blue-950">Required Skills</label>
                                <input value={formData.requiredSkills} onChange={e => setFormData({...formData, requiredSkills: e.target.value})} className="border p-2 rounded w-full outline-none focus:ring-1 ring-blue-500" />
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-blue-950">Description</label>
                                <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="border p-2 rounded w-full h-24 outline-none focus:ring-1 ring-blue-500" required></textarea>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-sm font-semibold text-blue-950">Start Date</label>
                                    <input type="date" value={formData.applicationStartDate} onChange={e => setFormData({...formData, applicationStartDate: e.target.value})} className="border p-2 w-full rounded" required />
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-blue-950">End Date</label>
                                    <input type="date" value={formData.applicationEndDate} onChange={e => setFormData({...formData, applicationEndDate: e.target.value})} className="border p-2 w-full rounded" required />
                                </div>
                            </div>
                            <button type="submit" className="bg-blue-950 text-white py-3 rounded-lg font-bold hover:bg-blue-900 transition mt-2">Publish Job</button>
                        </form>
                    </div>
                </div>
            )}

            {/* AI Ranking Modal */}
            {rankingModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
                        <div className="flex justify-between items-center p-6 border-b">
                            <h2 className="text-xl font-bold text-indigo-950 flex items-center gap-2">
                                <i className="fa-solid fa-robot text-indigo-600"></i> AI Candidate Ranking
                            </h2>
                            <button onClick={() => setRankingModal(false)} className="text-gray-400 hover:text-gray-600 text-3xl leading-none font-bold">&times;</button>
                        </div>
                        
                        <div className="p-6 bg-indigo-50 border-b flex flex-wrap gap-4 items-end">
                            <div>
                                <label className="text-sm font-semibold text-indigo-950 block mb-1">Top N Candidates</label>
                                <input 
                                    type="number" 
                                    min="1" max="50" 
                                    value={topN} 
                                    onChange={e => setTopN(parseInt(e.target.value) || 10)} 
                                    className="border p-2 rounded outline-none focus:ring-2 ring-indigo-500 w-24" 
                                />
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-indigo-950 block mb-1">Threshold (0.0 - 1.0)</label>
                                <input 
                                    type="number" 
                                    step="0.05" min="0" max="1" 
                                    value={threshold} 
                                    onChange={e => setThreshold(parseFloat(e.target.value) || 0)} 
                                    className="border p-2 rounded outline-none focus:ring-2 ring-indigo-500 w-32" 
                                />
                            </div>
                            <button 
                                onClick={handleRankCandidates}
                                disabled={rankingLoading}
                                className="bg-indigo-600 text-white px-4 py-2 rounded font-bold hover:bg-indigo-700 transition disabled:opacity-50"
                            >
                                {rankingLoading ? "Evaluating..." : "Re-rank"}
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            {rankingLoading ? (
                                <div className="py-10 text-center flex flex-col items-center justify-center">
                                    <i className="fa-solid fa-circle-notch fa-spin text-4xl text-indigo-500 mb-4"></i>
                                    <p className="text-indigo-950 font-bold animate-pulse">AI is reading and evaluating CVs...</p>
                                </div>
                            ) : rankedCandidates.length > 0 ? (
                                <div className="flex flex-col gap-4">
                                    {rankedCandidates.map((candidate, index) => (
                                        <div key={candidate.applicant_id} className="border rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-white hover:shadow-md transition">
                                            <div className="flex-shrink-0 w-12 h-12 bg-indigo-100 text-indigo-800 rounded-full flex items-center justify-center font-bold text-lg">
                                                #{index + 1}
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-bold text-lg text-gray-900">{candidate.metadata?.name || 'Unknown Candidate'}</h3>
                                                <p className="text-sm text-gray-600 mt-1"><span className="font-semibold text-gray-800">Skills:</span> {candidate.metadata?.skills || 'N/A'}</p>
                                            </div>
                                            <div className="flex flex-col items-end">
                                                <div className="text-2xl font-black text-indigo-600">
                                                    {Math.round(candidate.similarity * 100)}%
                                                </div>
                                                <p className="text-xs font-semibold text-gray-500 uppercase">Match</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-10 text-center text-gray-500 font-medium">
                                    No candidates met the minimum threshold or job has no applications.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* View/Review Application Modal */}
            {viewApplicationModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 pt-10 pb-10">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl h-full flex flex-col overflow-hidden">
                        <div className="flex justify-between items-center p-4 border-b">
                            <h2 className="text-xl font-bold text-blue-950">Review Application: {viewApplicationModal.applicant?.firstName} {viewApplicationModal.applicant?.lastName}</h2>
                            <button onClick={() => setViewApplicationModal(null)} className="text-gray-400 hover:text-gray-600 text-3xl leading-none font-bold">&times;</button>
                        </div>
                        <div className="flex flex-1 overflow-hidden">
                            {/* Left side: Information and Actions */}
                            <div className="w-1/3 p-6 flex flex-col justify-between border-r bg-gray-50 overflow-y-auto">
                                <div className="flex flex-col gap-6">
                                    <div className="grid grid-cols-1 gap-y-4 text-sm">
                                        <div>
                                            <p className="text-gray-500 text-xs uppercase tracking-wide">Contact</p>
                                            <p className="font-semibold">{viewApplicationModal.applicant?.email}</p>
                                            <p>{viewApplicationModal.applicant?.phone || 'No phone provided'}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 text-xs uppercase tracking-wide">Experience</p>
                                            <p className="font-semibold">{viewApplicationModal.applicant?.experienceYears || 0} years</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 text-xs uppercase tracking-wide">Education</p>
                                            <p className="font-semibold">{viewApplicationModal.applicant?.education || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 text-xs uppercase tracking-wide">Skills</p>
                                            <p className="font-semibold">{viewApplicationModal.applicant?.skills || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 text-xs uppercase tracking-wide">Applied On</p>
                                            <p className="font-semibold">{new Date(viewApplicationModal.applicationDate).toLocaleString()}</p>
                                        </div>
                                        {(() => {
                                            const candidateIdStr = String(viewApplicationModal.applicantID);
                                            const jobScoreIndex = jobScores.findIndex(c => c.applicant_id === candidateIdStr);
                                            const jobScoreInfo = jobScoreIndex !== -1 ? jobScores[jobScoreIndex] : null;
                                            
                                            return (
                                                <>
                                                    <div className="mt-2 bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                                                        <p className="text-indigo-800 text-xs uppercase tracking-wide font-bold mb-1"><i className="fa-solid fa-robot"></i> AI Match Score</p>
                                                        <p className="font-black text-xl text-indigo-600">
                                                            {jobScoreInfo ? `${Math.round(jobScoreInfo.similarity * 100)}%` : 'N/A'}
                                                        </p>
                                                    </div>
                                                    <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                                                        <p className="text-indigo-800 text-xs uppercase tracking-wide font-bold mb-1"><i className="fa-solid fa-trophy"></i> Rank</p>
                                                        <p className="font-black text-xl text-indigo-600">
                                                            {jobScoreIndex !== -1 ? `#${jobScoreIndex + 1} of ${jobScores.length}` : 'N/A'}
                                                        </p>
                                                    </div>
                                                </>
                                            );
                                        })()}
                                    </div>
                                </div>
                                <div className="flex flex-col gap-3 mt-8 pt-6 border-t border-gray-200">
                                    <button 
                                        onClick={() => handleReviewApplication(viewApplicationModal.applicationID, 'Approved')}
                                        className="w-full bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 transition"
                                    >
                                        Approve Candidate
                                    </button>
                                    <button 
                                        onClick={() => handleReviewApplication(viewApplicationModal.applicationID, 'Rejected')}
                                        className="w-full bg-red-600 text-white font-bold py-3 rounded-lg hover:bg-red-700 transition"
                                    >
                                        Reject Application
                                    </button>
                                </div>
                            </div>

                            {/* Right side: CV Viewer iframe */}
                            <div className="w-2/3 bg-gray-100 flex flex-col justify-center items-center">
                                {viewApplicationModal.applicant?.cV_File ? (
                                    <iframe 
                                        src={'http://localhost:5208' + viewApplicationModal.applicant.cV_File} 
                                        className="w-full h-full border-0"
                                        title="CV Document Viewer"
                                    />
                                ) : (
                                    <div className="text-gray-400 font-bold flex flex-col items-center gap-3">
                                        <i className="fa-solid fa-file-excel text-5xl"></i>
                                        <p>No CV Document Provided</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
