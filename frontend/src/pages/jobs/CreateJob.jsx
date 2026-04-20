import React from 'react';
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { jobApi, profileApi } from '../../api';
import { useToast } from '../../context/ToastContext';
import { MapContainer, TileLayer, Marker, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const CreateJob = () => {
    const navigate = useNavigate();
    const { developerId: targetDeveloperId } = useParams();
    const { success } = useToast();

    const [creating, setCreating] = useState(false);
    const [error, setError] = useState('');
    const [targetDeveloper, setTargetDeveloper] = useState(null);
    const [targetProfile, setTargetProfile] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        deadline: ''
    });

    useEffect(() => {
        if (targetDeveloperId) {
            const fetchDeveloper = async () => {
                try {
                    const res = await profileApi.getPublicProfile(targetDeveloperId);
                    setTargetDeveloper(res.user);
                    setTargetProfile(res.developerProfile);
                } catch (err) {
                    console.error("Failed to load targeted developer", err);
                }
            };
            fetchDeveloper();
        }
    }, [targetDeveloperId]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setCreating(true);

        try {
            const jobData = {
                ...formData,
                target_developer_id: targetDeveloperId,
                budget: 0 // Default starting budget
            };

            // Remove deadline if it's empty so backend doesn't parse invalid date
            if (!jobData.deadline) {
                delete jobData.deadline;
            }

            const response = await jobApi.createJob(jobData);
            success('Request posted successfully! Redirecting to chat to negotiate...');
            navigate(`/messages/${targetDeveloperId}?negotiate=${response.job.id}`);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create job');
        } finally {
            setCreating(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto animate-fade-in-up">
                <div className="pb-4 border-b border-slate-200 mb-8">
                    <h1 className="text-4xl font-display font-bold text-slate-900 tracking-tight">
                        Post a New <span className="text-gradient">Request</span>
                    </h1>
                    <p className="text-lg text-slate-600 mt-2">
                        Describe your project to find the perfect developer for your needs.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {error && (
                        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r-lg shadow-sm">
                            <div className="flex">
                                <svg className="h-5 w-5 text-red-400 mr-2" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                                <span>{error}</span>
                            </div>
                        </div>
                    )}

                    <div className="card shadow-md border-t-4 border-primary-500">
                        <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
                            <h2 className="text-2xl font-display font-bold text-slate-900">
                                {targetDeveloper ? `Direct Hire Request: @${targetDeveloper.username}` : 'Project Details'}
                            </h2>
                            {targetDeveloper && (
                                <span className="px-4 py-1.5 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-full text-xs font-bold uppercase tracking-wider shadow-sm">
                                    Direct Request
                                </span>
                            )}
                        </div>

                        {targetDeveloper && targetProfile && (
                            <div className="mb-8 p-5 bg-gradient-to-r from-indigo-50/50 to-blue-50/50 border border-indigo-100 rounded-xl text-sm shadow-sm relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-primary-100 rounded-full blur-3xl opacity-40 -mr-10 -mt-10"></div>
                                <h3 className="font-bold text-slate-800 mb-3 border-b border-indigo-100 pb-2 flex items-center relative z-10">
                                    <svg className="w-4 h-4 mr-1.5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    Developer Requirements
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
                                    <div>
                                        <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">Their Hourly Rate</span>
                                        <span className="font-semibold text-slate-900 border border-indigo-200 bg-white px-2.5 py-1 rounded-md text-green-700 shadow-sm inline-block">
                                            NPR {targetProfile.hourly_rate || '0'}/hr
                                        </span>
                                    </div>
                                    <div>
                                        <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">Their Work Preference</span>
                                        <span className="font-semibold text-slate-900 capitalize flex items-center">
                                            {targetProfile.work_preference === 'local' ? '📍 Local Only' : '💻 Remote Only'}
                                            {targetProfile.work_preference === 'local' && targetProfile.service_radius && (
                                                <span className="ml-1 text-slate-500 text-xs">(within {targetProfile.service_radius}km)</span>
                                            )}
                                        </span>
                                    </div>
                                </div>
                                {targetProfile.work_preference === 'local' && targetProfile.latitude && targetProfile.longitude && (
                                    <div className="mt-4 border border-indigo-100 rounded-lg overflow-hidden h-[200px] relative z-10 w-full">
                                        <MapContainer 
                                            center={[Number(targetProfile.latitude), Number(targetProfile.longitude)]} 
                                            zoom={10} 
                                            scrollWheelZoom={false}
                                            dragging={false}
                                            zoomControl={true}
                                            className="h-full w-full relative z-0"
                                        >
                                            <TileLayer
                                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                            />
                                            <Marker position={[Number(targetProfile.latitude), Number(targetProfile.longitude)]} />
                                            {targetProfile.service_radius && (
                                                <Circle
                                                    center={[Number(targetProfile.latitude), Number(targetProfile.longitude)]}
                                                    radius={Number(targetProfile.service_radius) * 1000}
                                                    pathOptions={{ color: '#4f46e5', fillColor: '#4f46e5', fillOpacity: 0.2 }}
                                                />
                                            )}
                                        </MapContainer>
                                        <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded shadow-sm text-[10px] font-bold text-indigo-700 z-[400] pointer-events-none">
                                            Service Area: {targetProfile.service_radius}km
                                        </div>
                                    </div>
                                )}
                                <p className="text-slate-500 text-xs mt-3 italic relative z-10">
                                    Please respect the developer's preferences when submitting your budget and location proposal below.
                                </p>
                            </div>
                        )}

                        <div className="space-y-6">
                            <div className="space-y-1">
                                <label htmlFor="title" className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    Request Title <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="title"
                                    name="title"
                                    className="input-field text-lg font-medium"
                                    value={formData.title}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g., Full Stack Developer for E-commerce Platform"
                                />
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="description" className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    Request Description <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    id="description"
                                    name="description"
                                    rows="8"
                                    className="input-field leading-relaxed"
                                    value={formData.description}
                                    onChange={handleChange}
                                    required
                                    placeholder="Provide a detailed description of the request, requirements, deliverables, and timeline..."
                                />
                                <p className="text-xs font-medium text-slate-400 mt-2 flex items-center">
                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    Be as detailed as possible to attract the right developers
                                </p>
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="deadline" className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    Project Deadline <span className="text-slate-400 normal-case font-medium">(Optional)</span>
                                </label>
                                <input
                                    type="date"
                                    id="deadline"
                                    name="deadline"
                                    className="input-field text-lg font-medium"
                                    value={formData.deadline}
                                    onChange={handleChange}
                                    min={new Date().toISOString().split('T')[0]} // Prevents selecting past dates
                                />
                                <p className="text-xs font-medium text-slate-400 mt-2 flex items-center">
                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    When do you need this completed?
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-6 shadow-sm">
                        <div className="flex items-start">
                            <div className="flex-shrink-0 mt-1">
                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                    <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                            <div className="ml-4">
                                <h3 className="text-base font-bold text-blue-900">Tips for an engaging request</h3>
                                <div className="mt-2 text-sm text-blue-800">
                                    <ul className="list-disc list-inside space-y-1.5 opacity-90">
                                        <li>Be clear and specific about your requirements and milestones</li>
                                        <li>Define what "success" looks like for this project</li>
                                        <li>Specify required technical stack and experience level needed</li>
                                        <li>Wait for the developer to propose an initial quote</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-end space-x-4 pt-4 border-t border-slate-200">
                        <button
                            type="button"
                            onClick={() => navigate('/jobs/my-jobs')}
                            className="px-6 py-3 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={creating}
                            className="btn-primary min-w-[180px] flex justify-center items-center py-3 text-lg"
                        >
                            {creating ? (
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            ) : null}
                            {creating ? 'Publishing...' : 'Publish Request'}
                        </button>
                    </div>
                </form>
            </div>
        </DashboardLayout>
    );
};

export default CreateJob;
