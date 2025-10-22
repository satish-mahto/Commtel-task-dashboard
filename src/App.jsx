import React, { useState, useMemo, useCallback } from 'react';

// --- Data Constants (Moved from original <script> tag) ---
const PROJECT_NAMES = [
    'A1094-T166', 'A1042-T1182', 'A1090-T1164', 'T1184', 'T1185', 'A1033-T1168',
    'A1032-T1167', 'T1199', 'T1201', 'T1209', 'T1205', 'T1222', 'T1208', 'T1218',
    'T1216', 'T1221', 'T1241', 'T1239', 'T1217', 'A1092-T1153', 'A1035-T1173',
    'A1064-T1159', 'A1077-T1183'
];

const PROJECT_COLORS = [
    'from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700',
    'from-green-500 to-green-600 hover:from-green-600 hover:to-green-700',
    'from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700',
    'from-red-500 to-red-600 hover:from-red-600 hover:to-red-700',
    'from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700',
    'from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700',
    'from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700',
    'from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700',
    'from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700',
    'from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700',
    'from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700',
    'from-violet-500 to-violet-600 hover:from-violet-600 hover:to-violet-700',
    'from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700',
    'from-lime-500 to-lime-600 hover:from-lime-600 hover:to-lime-700',
    'from-sky-500 to-sky-600 hover:from-sky-600 hover:to-sky-700',
    'from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700',
    'from-fuchsia-500 to-fuchsia-600 hover:from-fuchsia-600 hover:to-fuchsia-700',
    'from-slate-500 to-slate-600 hover:from-slate-600 hover:to-slate-700',
    'from-stone-500 to-stone-600 hover:from-stone-600 hover:to-stone-700',
    'from-zinc-500 to-zinc-600 hover:from-zinc-600 hover:to-zinc-700',
    'from-neutral-500 to-neutral-600 hover:from-neutral-600 hover:to-neutral-700',
    'from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700',
    'from-red-400 to-red-500 hover:from-red-500 hover:to-red-600'
];
// -----------------------------------------------------------

// Utility function to get the ordinal suffix for rank
const getRankSuffix = (rank) => {
    if (rank === 1) return 'st';
    if (rank === 2) return 'nd';
    if (rank === 3) return 'rd';
    return 'th';
};

/**
 * Main Task Dashboard Component
 */
export default function Dashboard() {
    // State to hold all submitted tasks
    const [queries, setQueries] = useState([]);
    // State to manage the currently selected project for the detail view
    const [selectedProject, setSelectedProject] = useState(null);
    // State for the task submission form fields
    const [formData, setFormData] = useState({
        controllerName: '',
        issueDescription: '',
        correctiveMeasure: '',
        taskStatus: 'ongoing',
    });
    // State for showing the success/error message after form submission
    const [message, setMessage] = useState(null);

    // --- Memoized Statistics and Counts ---

    // Calculate project counts and total tasks (Runs only when 'queries' change)
    const { projectCounts, totalQueries } = useMemo(() => {
        const counts = {};
        PROJECT_NAMES.forEach(p => counts[p] = 0);
        
        queries.forEach(query => {
            if (counts.hasOwnProperty(query.project)) {
                counts[query.project]++;
            }
        });

        return {
            projectCounts: counts,
            totalQueries: queries.length,
        };
    }, [queries]);

    // Calculate all project statistics (Runs only when 'projectCounts' or 'totalQueries' change)
    const allProjectStats = useMemo(() => {
        const stats = PROJECT_NAMES.map(project => {
            const count = projectCounts[project] || 0;
            const percentage = totalQueries > 0 ? (count / totalQueries * 100).toFixed(1) : 0;
            return { project, count, percentage };
        });

        const sortedProjects = [...stats].sort((a, b) => b.count - a.count);

        return {
            stats: stats,
            topProjects: sortedProjects.slice(0, 5),
            // Map for quick rank lookup by project name
            projectRanks: sortedProjects.reduce((acc, item, index) => {
                acc[item.project] = index + 1;
                return acc;
            }, {}),
        };
    }, [projectCounts, totalQueries]);

    // Current project data for the Project Page (Runs only when 'queries' or 'selectedProject' change)
    const currentProjectQueries = useMemo(() => {
        return queries.filter(q => q.project === selectedProject);
    }, [queries, selectedProject]);

    // --- Event Handlers ---

    const handleProjectSelect = useCallback((project) => {
        setSelectedProject(project);
        setMessage(null); // Clear any previous success/error messages
    }, []);

    const handleBackToDashboard = useCallback(() => {
        setSelectedProject(null);
        setFormData({
            controllerName: '',
            issueDescription: '',
            correctiveMeasure: '',
            taskStatus: 'ongoing',
        });
        setMessage(null);
    }, []);

    const handleFormChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
        setMessage(null); // Clear message on input change
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        
        const { controllerName, issueDescription, correctiveMeasure, taskStatus } = formData;

        if (!controllerName || !issueDescription || !correctiveMeasure) {
            setMessage({ type: 'error', text: 'Please fill in all required fields.' });
            setTimeout(() => setMessage(null), 3000);
            return;
        }

        const newQuery = {
            id: Date.now(),
            project: selectedProject,
            controller: controllerName.trim(),
            issue: issueDescription.trim(),
            measure: correctiveMeasure.trim(),
            status: taskStatus,
            date: new Date().toLocaleDateString(),
            timestamp: new Date().toLocaleString(),
        };

        // Add new query to the front of the array (like unshift in plain JS)
        setQueries(prevQueries => [newQuery, ...prevQueries]);

        // Show success message
        setMessage({ type: 'success', text: 'Task submitted successfully!' });
        setTimeout(() => setMessage(null), 5000);

        // Reset form
        setFormData({
            controllerName: '',
            issueDescription: '',
            correctiveMeasure: '',
            taskStatus: 'ongoing',
        });
    };

    // --- Sub-Components (Render Functions) ---

    // 1. Project Selection Grid
    const renderProjectGrid = () => (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {PROJECT_NAMES.map((project, index) => {
                const colorClass = PROJECT_COLORS[index % PROJECT_COLORS.length];
                const count = projectCounts[project] || 0;
                return (
                    <div
                        key={project}
                        className={`bg-gradient-to-br ${colorClass} text-white p-6 rounded-lg cursor-pointer transition-all duration-200 transform hover:scale-105 shadow-lg`}
                        onClick={() => handleProjectSelect(project)}
                    >
                        <div className="text-center">
                            <div className="text-lg font-bold mb-2">{project}</div>
                            <div className="text-sm opacity-90">
                                <span className="query-count">{count}</span> tasks
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );

    // 2. Project Statistics List (for Dashboard)
    const renderProjectStatsList = () => {
        return allProjectStats.stats.map(({ project, count, percentage }) => (
            <div key={project} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                <span className="text-sm font-medium text-gray-700">{project}</span>
                <div className="flex items-center space-x-2">
                    <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                            style={{ width: `${percentage}%` }}
                        ></div>
                    </div>
                    <span className="text-sm font-bold text-gray-800 w-8 text-right">{count}</span>
                </div>
            </div>
        ));
    };

    // 3. Top Projects List (for Dashboard)
    const renderTopProjects = () => {
        const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
        
        if (allProjectStats.topProjects.length === 0) {
            return <p className="text-gray-500 text-center py-4">No data yet</p>;
        }

        return allProjectStats.topProjects.map(({ project, count }, index) => (
            <div key={project} className="flex justify-between items-center py-2">
                <div className="flex items-center space-x-2">
                    <span className="text-lg">{medals[index]}</span>
                    <span className="text-sm font-medium text-gray-700">{project}</span>
                </div>
                <span className="text-sm font-bold text-gray-800">{count}</span>
            </div>
        ));
    };

    // 4. Project-Specific Queries Table
    const renderProjectQueriesTable = () => {
        if (currentProjectQueries.length === 0) {
            return (
                <p className="border border-gray-300 px-4 py-8 text-center text-gray-500 rounded-lg bg-gray-50">
                    No tasks for this project yet. Be the first to submit one!
                </p>
            );
        }

        return (
            <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-300">
                    <thead>
                        <tr className="bg-gray-50">
                            <th className="border border-gray-300 px-4 py-3 text-left text-sm font-semibold text-gray-700">S.No</th>
                            <th className="border border-gray-300 px-4 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                            <th className="border border-gray-300 px-4 py-3 text-left text-sm font-semibold text-gray-700">Controller/Server</th>
                            <th className="border border-gray-300 px-4 py-3 text-left text-sm font-semibold text-gray-700">Description of Issue</th>
                            <th className="border border-gray-300 px-4 py-3 text-left text-sm font-semibold text-gray-700">Corrective Measure</th>
                            <th className="border border-gray-300 px-4 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentProjectQueries.map((query, index) => {
                            const statusBadge = query.status === 'completed'
                                ? <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">Completed</span>
                                : <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full">Ongoing</span>;

                            return (
                                <tr key={query.id} className="hover:bg-gray-50">
                                    <td className="border border-gray-300 px-4 py-3 text-sm text-gray-700">{index + 1}</td>
                                    <td className="border border-gray-300 px-4 py-3 text-sm text-gray-700">{query.date}</td>
                                    <td className="border border-gray-300 px-4 py-3 text-sm text-gray-700">{query.controller}</td>
                                    <td className="border border-gray-300 px-4 py-3 text-sm text-gray-700">{query.issue}</td>
                                    <td className="border border-gray-300 px-4 py-3 text-sm text-gray-700">{query.measure}</td>
                                    <td className="border border-gray-300 px-4 py-3 text-sm text-gray-700">{statusBadge}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        );
    };

    // --- Main Render Logic ---

    return (
        <div className="min-h-full bg-gradient-to-br from-blue-50 to-indigo-100">
            <div className="min-h-full p-6">
                <header className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-gray-800 mb-2">COMMTEL TASKS DASHBOARD</h1>
                    <p className="text-gray-600">Submit tasks and track project activity in real-time</p>
                </header>

                {/* Main Dashboard Page */}
                {selectedProject === null && (
                    <div className="max-w-7xl mx-auto">
                        {/* Project Selection Grid */}
                        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                            <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">Select a Project</h2>
                            {renderProjectGrid()}
                        </div>

                        <div className="grid lg:grid-cols-2 gap-8">
                            {/* Statistics Panel */}
                            <div className="space-y-6">
                                <div className="bg-white rounded-xl shadow-lg p-6">
                                    <h3 className="text-xl font-semibold text-gray-800 mb-4">Task Statistics</h3>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                            <span className="font-medium text-gray-700">Total Tasks</span>
                                            <span className="text-2xl font-bold text-blue-600">{totalQueries}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-xl shadow-lg p-6">
                                    <h3 className="text-xl font-semibold text-gray-800 mb-4">Tasks by Project</h3>
                                    <div className="space-y-2">
                                        {renderProjectStatsList()}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl shadow-lg p-6">
                                <h3 className="text-xl font-semibold text-gray-800 mb-4">Most Active Projects</h3>
                                <div className="space-y-2">
                                    {renderTopProjects()}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Project Query Page */}
                {selectedProject !== null && (
                    <div className="max-w-4xl mx-auto">
                        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-3xl font-bold text-gray-800">{selectedProject}</h2>
                                <button
                                    onClick={handleBackToDashboard}
                                    className="px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors font-semibold"
                                >
                                    ← Back to Dashboard
                                </button>
                            </div>

                            {/* Query Submission Form and Stats */}
                            <div className="grid md:grid-cols-2 gap-8">
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-800 mb-4">Submit New Task</h3>
                                    <form onSubmit={handleFormSubmit} className="space-y-6">
                                        {/* Input: Controller Name */}
                                        <div>
                                            <label htmlFor="controllerName" className="block text-sm font-medium text-gray-700 mb-2">Name of Controller/Server</label>
                                            <input 
                                                type="text" 
                                                id="controllerName"
                                                value={formData.controllerName}
                                                onChange={handleFormChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
                                                placeholder="Enter controller or server name"
                                            />
                                        </div>

                                        {/* Textarea: Issue Description */}
                                        <div>
                                            <label htmlFor="issueDescription" className="block text-sm font-medium text-gray-700 mb-2">Description of Issue</label>
                                            <textarea 
                                                id="issueDescription" 
                                                rows="4"
                                                value={formData.issueDescription}
                                                onChange={handleFormChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none" 
                                                placeholder="Describe the issue in detail..."
                                            ></textarea>
                                        </div>

                                        {/* Textarea: Corrective Measure */}
                                        <div>
                                            <label htmlFor="correctiveMeasure" className="block text-sm font-medium text-gray-700 mb-2">Corrective Measure Taken</label>
                                            <textarea 
                                                id="correctiveMeasure" 
                                                rows="4" 
                                                value={formData.correctiveMeasure}
                                                onChange={handleFormChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none" 
                                                placeholder="Describe the corrective measures taken..."
                                            ></textarea>
                                        </div>

                                        {/* Select: Task Status */}
                                        <div>
                                            <label htmlFor="taskStatus" className="block text-sm font-medium text-gray-700 mb-2">Task Status</label>
                                            <select 
                                                id="taskStatus" 
                                                value={formData.taskStatus}
                                                onChange={handleFormChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                            >
                                                <option value="ongoing">Ongoing</option>
                                                <option value="completed">Completed</option>
                                            </select>
                                        </div>

                                        <button 
                                            type="submit" 
                                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors duration-200 transform hover:scale-105 text-lg"
                                        >
                                            Submit Task
                                        </button>
                                    </form>

                                    {/* Submission Messages */}
                                    {message && (
                                        <div className={`mt-4 p-4 ${message.type === 'success' ? 'bg-green-100 border-green-400 text-green-700' : 'bg-red-100 border-red-400 text-red-700'} border rounded-lg`}>
                                            <div className="flex items-center">
                                                <span className="mr-2">{message.type === 'success' ? '✓' : '✗'}</span>
                                                {message.text}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Project Statistics for current Project Page */}
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-800 mb-4">Project Statistics</h3>
                                    <div className="space-y-4">
                                        <div className="bg-blue-50 p-4 rounded-lg">
                                            <div className="text-2xl font-bold text-blue-600">
                                                {projectCounts[selectedProject] || 0}
                                            </div>
                                            <div className="text-sm text-gray-600">Total Tasks</div>
                                        </div>
                                        <div className="bg-green-50 p-4 rounded-lg">
                                            <div className="text-2xl font-bold text-green-600">
                                                {projectCounts[selectedProject] > 0 ? `${allProjectStats.projectRanks[selectedProject]}${getRankSuffix(allProjectStats.projectRanks[selectedProject])}` : '-'}
                                            </div>
                                            <div className="text-sm text-gray-600">Project Rank</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Project Queries List */}
                        <div className="bg-white rounded-xl shadow-lg p-6">
                            <h3 className="text-xl font-semibold text-gray-800 mb-6">All Tasks for This Project</h3>
                            {renderProjectQueriesTable()}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}