import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function HrRankCandidates() {
    const [jobs, setJobs] = useState([]);
    const [selectedJobId, setSelectedJobId] = useState('');
    const [rankedCandidates, setRankedCandidates] = useState([]);
    const [loading, setLoading] = useState(false);
    const [rankingLoading, setRankingLoading] = useState(false);
    
    // Config parameters
    const [topN, setTopN] = useState(10);
    const [threshold, setThreshold] = useState(0.75);

    const token = localStorage.getItem("userToken");
    const axiosConfig = {
        headers: { Authorization: `Bearer ${token}` }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/hr/recruitment/jobs', axiosConfig);
            setJobs(res.data);
            if (res.data.length > 0) {
                setSelectedJobId(res.data[0].jobID);
            }
        } catch (error) {
            toast.error("Failed to load jobs");
        } finally {
            setLoading(false);
        }
    };

    const handleRankCandidates = async () => {
        if (!selectedJobId) {
            toast.error("Please select a job first.");
            return;
        }
        setRankingLoading(true);
        setRankedCandidates([]);
        try {
            const res = await axios.get(`/api/hr/recruitment/jobs/${selectedJobId}/rank-candidates`, {
                ...axiosConfig,
                params: {
                    top_n: topN,
                    threshold: threshold
                }
            });
            setRankedCandidates(res.data.candidates || []);
            if (!res.data.candidates || res.data.candidates.length === 0) {
                toast("No candidates met the threshold.", { icon: "ℹ️" });
            } else {
                toast.success("Candidates ranked successfully!");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to rank candidates");
            setRankedCandidates([]);
        } finally {
            setRankingLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border p-6 min-h-[500px]">
            <div className="flex flex-col md:flex-row gap-6 border-b pb-6 mb-6">
                <div className="flex-1">
                    <h2 className="text-xl font-bold text-indigo-950 flex items-center gap-2 mb-4">
                        <i className="fa-solid fa-robot text-indigo-600"></i> AI Candidate Ranking
                    </h2>
                    <p className="text-gray-600 text-sm">
                        Select a job posting and use our AI model to automatically parse and rank all applicant CVs against the job requirements.
                    </p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4 items-end bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                    <div>
                        <label className="text-xs font-bold text-indigo-950 block mb-1 uppercase tracking-wide">Select Job</label>
                        <select 
                            value={selectedJobId} 
                            onChange={e => setSelectedJobId(e.target.value)}
                            className="border p-2.5 rounded-lg outline-none focus:ring-2 ring-indigo-500 w-full sm:w-64 bg-white font-medium"
                            disabled={loading}
                        >
                            {loading ? <option>Loading jobs...</option> : jobs.map(j => (
                                <option key={j.jobID} value={j.jobID}>{j.title}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-indigo-950 block mb-1 uppercase tracking-wide">Top N</label>
                        <input 
                            type="number" min="1" max="50" 
                            value={topN} 
                            onChange={e => setTopN(parseInt(e.target.value) || 10)} 
                            className="border p-2.5 rounded-lg outline-none focus:ring-2 ring-indigo-500 w-20 text-center font-medium" 
                        />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-indigo-950 block mb-1 uppercase tracking-wide">Threshold</label>
                        <input 
                            type="number" step="0.05" min="0" max="1" 
                            value={threshold} 
                            onChange={e => setThreshold(parseFloat(e.target.value) || 0)} 
                            className="border p-2.5 rounded-lg outline-none focus:ring-2 ring-indigo-500 w-24 text-center font-medium" 
                        />
                    </div>
                    <button 
                        onClick={handleRankCandidates}
                        disabled={rankingLoading || !selectedJobId}
                        className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-indigo-700 transition shadow-md disabled:opacity-50 whitespace-nowrap h-[42px]"
                    >
                        {rankingLoading ? <><i className="fa-solid fa-spinner fa-spin mr-2"></i>Ranking...</> : "Rank AI"}
                    </button>
                </div>
            </div>

            <div className="flex-1">
                {rankingLoading ? (
                    <div className="py-20 text-center flex flex-col items-center justify-center">
                        <i className="fa-solid fa-robot fa-bounce text-5xl text-indigo-400 mb-6"></i>
                        <h3 className="text-indigo-950 font-bold text-lg mb-2">Analyzing Resumes...</h3>
                        <p className="text-gray-500 text-sm animate-pulse max-w-sm">The AI is currently reading candidate CVs, evaluating their skills, and comparing them to the job description...</p>
                    </div>
                ) : rankedCandidates.length > 0 ? (
                    <div>
                        <h3 className="font-bold text-gray-800 mb-4 flex justify-between items-center">
                            <span>Top {rankedCandidates.length} Matches</span>
                            <span className="text-xs font-normal text-gray-500 bg-gray-100 px-3 py-1 rounded-full">Score &gt; {threshold * 100}%</span>
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {rankedCandidates.map((rawCandidate, index) => {
                                const candidateId = rawCandidate.applicant_id || rawCandidate.id || rawCandidate.Id || index;
                                const score = rawCandidate.similarity ?? rawCandidate.score ?? rawCandidate.Score ?? 0;
                                const metadata = rawCandidate.metadata || rawCandidate.Metadata || {};
                                const name = metadata.name || metadata.Name || metadata.firstName || 'Unknown Candidate';
                                const skills = metadata.skills || metadata.Skills || null;
                                
                                return (
                                <div key={candidateId} className="border border-gray-200 rounded-xl p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-white hover:border-indigo-300 hover:shadow-lg transition-all group">
                                    <div className={`flex-shrink-0 w-14 h-14 rounded-full flex items-center justify-center font-black text-xl shadow-inner
                                        ${index === 0 ? 'bg-amber-100 text-amber-600 border-2 border-amber-300' : 
                                          index === 1 ? 'bg-slate-100 text-slate-500 border-2 border-slate-300' : 
                                          index === 2 ? 'bg-orange-50 text-orange-800 border-2 border-orange-200' : 
                                          'bg-indigo-50 text-indigo-800'}`}>
                                        #{index + 1}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-bold text-lg text-gray-900 group-hover:text-indigo-700 transition-colors">
                                            {name}
                                        </h3>
                                        <div className="mt-2 flex flex-wrap gap-1">
                                            {skills ? 
                                                skills.split(',').map((skill, i) => (
                                                    <span key={i} className="bg-gray-100 text-gray-600 text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded">
                                                        {skill.trim()}
                                                    </span>
                                                )) 
                                            : <span className="text-xs text-gray-400 italic">No specific skills extracted</span>}
                                        </div>
                                        {/* Debug info if properties are entirely missing */}
                                        {name === 'Unknown Candidate' && (
                                            <div className="text-[9px] text-red-400 mt-1 break-all">
                                                Raw Data: {JSON.stringify(rawCandidate)}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex flex-col items-end justify-center h-full border-l pl-4 border-gray-100">
                                        <div className={`text-3xl font-black ${score >= 0.8 ? 'text-green-500' : score >= 0.6 ? 'text-indigo-500' : 'text-amber-500'}`}>
                                            {Math.round(score * 100)}%
                                        </div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Match</p>
                                    </div>
                                </div>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <div className="py-20 text-center flex flex-col items-center justify-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <i className="fa-solid fa-clipboard-user text-3xl text-gray-300"></i>
                        </div>
                        <h3 className="font-bold text-gray-600">No Candidates Ranked</h3>
                        <p className="text-sm text-gray-400 mt-1 max-w-sm">Select a job from the top menu and click "Rank AI" to evaluate submitted applications.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
