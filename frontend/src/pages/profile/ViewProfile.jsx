import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { profileApi, ratingApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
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

const ViewProfile = () => {
    const { userId } = useParams();
    const navigate = useNavigate();
    const { user: authUser } = useAuth();
    
    const [displayUser, setDisplayUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [skillTestScores, setSkillTestScores] = useState([]);
    const [ratings, setRatings] = useState([]);
    const [averageRating, setAverageRating] = useState(0);
    const [loading, setLoading] = useState(true);

    const isOwnProfile = !userId || userId === authUser?.id?.toString();

    useEffect(() => {
        fetchProfileData();
    }, [userId]);

    const fetchProfileData = async () => {
        setLoading(true);
        try {
            let targetId;
            let targetRole;
            let profileData;
            let skillsData = [];

            if (!isOwnProfile) {
                const res = await profileApi.getPublicProfile(userId);
                setDisplayUser(res.user);
                targetId = res.user.id;
                targetRole = res.user.role;
                profileData = res.user.role.toLowerCase() === 'client' ? res.clientProfile : res.developerProfile;
                skillsData = res.skillTestScores || [];
            } else {
                setDisplayUser(authUser);
                targetId = authUser.id;
                targetRole = authUser.role;
                const res = await profileApi.getProfile();
                profileData = res.profile;
                if (targetRole.toLowerCase() === 'developer') {
                    // Normalize the legacy profile object structure
                    profileData = res.profile?.developerProfile || res.profile;
                    skillsData = res.profile?.skillTestScores || [];
                } else if (targetRole.toLowerCase() === 'client') {
                    profileData = res.profile?.clientProfile || res.profile;
                }
            }

            setProfile(profileData);
            setSkillTestScores(skillsData);

            // Fetch ratings if not admin
            if (targetRole && targetRole.toLowerCase() !== 'admin') {
                const [ratingsRes, avgRes] = await Promise.all([
                    ratingApi.getRatingsForUser(targetId, targetRole),
                    ratingApi.getAverageRating(targetId, targetRole)
                ]);
                setRatings(ratingsRes.ratings || []);
                setAverageRating(avgRes.average || 0);
            }
        } catch (error) {
            console.error('Failed to fetch profile:', error);
            if (!isOwnProfile) {
                alert('Could not load profile. It may not exist.');
                navigate('/dashboard');
            }
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
            </DashboardLayout>
        );
    }

    if (!displayUser) return null;

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                    <div>
                        <h1 className="text-3xl font-display font-bold text-gray-900">
                            {isOwnProfile ? 'My Profile' : `${displayUser.username}'s Profile`}
                        </h1>
                        {!isOwnProfile && (
                            <Link to="/jobs" className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center mt-2 font-medium">
                                &larr; Back to browsing
                            </Link>
                        )}
                    </div>
                    {isOwnProfile ? (
                        <Link to="/profile/edit" className="btn-secondary">
                            Edit Profile
                        </Link>
                    ) : (
                        displayUser.role.toLowerCase() === 'developer' && authUser?.role?.toLowerCase() === 'client' && (
                            profile?.availability_status === 'unavailable' ? (
                                <button disabled className="btn-secondary opacity-60 cursor-not-allowed">
                                    Developer Unavailable
                                </button>
                            ) : (
                                <button 
                                    onClick={() => {
                                        if (authUser?.kyc_status?.toLowerCase() !== 'verified' && authUser?.kyc_status?.toLowerCase() !== 'approved') {
                                            alert('Please complete your KYC verification first before proposing a project to highly skilled developers.');
                                            navigate('/dashboard/client');
                                        } else {
                                            navigate(`/jobs/hire/${displayUser.id}`);
                                        }
                                    }}
                                    className="btn-primary shadow-lg shadow-primary-500/30"
                                >
                                    Propose Project &rarr;
                                </button>
                            )
                        )
                    )}
                </div>

                {/* Main Identity Card */}
                <div className="card bg-white border border-gray-100 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary-50 to-indigo-50 rounded-full blur-3xl opacity-50 -mr-20 -mt-20"></div>
                    <div className="flex items-start space-x-6 relative z-10">
                        {/* Avatar */}
                        <div className="flex-shrink-0">
                            <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-primary-500 to-indigo-600 text-white flex items-center justify-center text-5xl font-bold shadow-xl shadow-primary-500/20 transform hover:scale-105 transition-transform">
                                {displayUser?.username?.charAt(0).toUpperCase() || 'U'}
                            </div>
                        </div>

                        {/* Info */}
                        <div className="flex-1 pt-2">
                            <h2 className="text-3xl font-bold text-gray-900 capitalize">{displayUser?.name || displayUser?.username}</h2>
                            <p className="text-gray-500 mt-1 font-medium">{displayUser?.email}</p>
                            
                            <div className="flex items-center gap-3 mt-4">
                                <span className={`px-4 py-1.5 rounded-full text-sm font-bold tracking-wide uppercase shadow-sm border ${displayUser.role.toLowerCase() === 'developer' ? 'bg-indigo-50 text-indigo-800 border-indigo-200' : 'bg-blue-50 text-blue-800 border-blue-200'}`}>
                                    {displayUser?.role}
                                </span>

                                { (displayUser?.kyc_status?.toLowerCase() === 'approved' || displayUser?.kyc_status?.toLowerCase() === 'verified') && (
                                    <span className="px-4 py-1.5 rounded-full text-sm font-bold tracking-wide uppercase shadow-sm border bg-green-50 text-green-800 border-green-200 flex items-center">
                                        <svg className="w-4 h-4 mr-1.5 text-green-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                                        ID Verified
                                    </span>
                                )}

                                { displayUser?.role?.toLowerCase() === 'developer' && profile?.is_verified && (
                                    <span className="px-4 py-1.5 rounded-full text-sm font-bold tracking-wide uppercase shadow-sm border bg-blue-50 text-blue-800 border-blue-200 flex items-center">
                                        <svg className="w-4 h-4 mr-1.5 text-blue-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                                        Skill Verified
                                    </span>
                                )}
                                
                                {displayUser?.role?.toLowerCase() === 'developer' && profile?.availability_status && (
                                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase shadow-sm border ${profile.availability_status === 'available' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                                        {profile.availability_status === 'available' ? '🟢 Available for Hire' : '⛔ Unavailable'}
                                    </span>
                                )}
                                
                                {displayUser?.role?.toLowerCase() !== 'admin' && (
                                    <div className="flex items-center space-x-1.5 bg-yellow-50 px-3 py-1.5 rounded-full border border-yellow-100">
                                        <span className="text-lg font-bold text-yellow-700">{Number(averageRating || 0).toFixed(1)}</span>
                                        <span className="text-yellow-500">★</span>
                                        <span className="text-yellow-600 text-xs font-semibold ml-1">({ratings.length} reviews)</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Client Profile Details */}
                {displayUser?.role?.toLowerCase() === 'client' && profile && (
                    <div className="card">
                        <h3 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-3 mb-5">Company Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Company Name</label>
                                <p className="text-slate-900 font-medium">{profile.company_name || 'Not specified'}</p>
                            </div>
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">WhatsApp Number</label>
                                <p className="text-slate-900 font-medium">{profile.whatsapp_number || 'Not specified'}</p>
                            </div>
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 md:col-span-2">
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Location</label>
                                <p className="text-slate-900 font-medium">{profile.address || profile.location || 'Not specified'}</p>
                            </div>
                            <div className="md:col-span-2 bg-slate-50 p-5 rounded-xl border border-slate-100">
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Company Bio</label>
                                <p className="text-slate-700 leading-relaxed">{profile.bio || 'No bio provided'}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Developer Profile Details */}
                {displayUser?.role?.toLowerCase() === 'developer' && profile && (
                    <div className="space-y-6">
                        
                        {/* Verified Skill Tests Badges */}
                        <div className="card border-t-4 border-indigo-500">
                            <div className="flex items-center space-x-2 mb-5">
                                <svg className="w-6 h-6 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>
                                <h3 className="text-xl font-bold text-gray-900">Verified Technical Skills</h3>
                            </div>
                            
                            {skillTestScores.length > 0 ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {skillTestScores.map(test => (
                                        <div key={test.technology} className={`p-4 rounded-xl border ${test.passed ? 'bg-indigo-50/50 border-indigo-100' : 'bg-slate-50 border-slate-200'} relative overflow-hidden group`}>
                                            {test.passed && (
                                                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-indigo-400 to-primary-500 rounded-bl-full opacity-10 group-hover:opacity-20 transition-opacity"></div>
                                            )}
                                            <div className="flex justify-between items-start mb-2">
                                                <h4 className="font-bold text-gray-900 capitalize">{test.technology}</h4>
                                                {test.passed ? (
                                                    <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-1 rounded shadow-sm flex items-center">
                                                        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                                                        Passed
                                                    </span>
                                                ) : (
                                                    <span className="bg-slate-200 text-slate-600 text-xs font-bold px-2 py-1 rounded">Needs Retake</span>
                                                )}
                                            </div>
                                            <div className="flex items-end justify-between mt-4">
                                                <div>
                                                    <span className="text-2xl font-black text-gray-900">{test.percentage}%</span>
                                                    <span className="text-xs text-gray-500 ml-1 block">Score ({test.score}/{test.totalQuestions})</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-slate-50 rounded-xl p-6 text-center border border-dashed border-slate-200">
                                    <p className="text-slate-500 font-medium">No verified skills yet.</p>
                                    {isOwnProfile && (
                                        <Link to="/developer/skill-test" className="text-indigo-600 font-bold text-sm mt-2 inline-block hover:underline">
                                            Take your first technical assessment &rarr;
                                        </Link>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Traditional Profile Grid */}
                        <div className="card">
                            <h3 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-3 mb-5">Professional Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">General Experience</label>
                                    <p className="text-slate-900 font-medium">{profile.experience_years || 0} Years Active</p>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Hourly Rate</label>
                                    <p className="text-slate-900 font-bold text-lg text-green-700">NPR {profile.hourly_rate || '0'}/hr</p>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">WhatsApp</label>
                                    <p className="text-slate-900 font-medium">{profile.whatsapp_number || 'Not specified'}</p>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Work Preference</label>
                                    <p className="text-slate-900 font-medium capitalize">
                                        {profile.work_preference === 'local' ? 'Local Only' : 'Remote Only'}
                                        {profile.work_preference === 'local' && profile.service_radius ? ` (within ${profile.service_radius}km)` : ''}
                                    </p>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Location</label>
                                    <p className="text-slate-900 font-medium">{profile.address || profile.location || 'Not specified'}</p>
                                </div>
                                {profile.work_preference === 'local' && profile.latitude && profile.longitude && (
                                    <div className="md:col-span-2 bg-slate-50 p-2 rounded-xl border border-slate-100 h-[300px] overflow-hidden relative z-0">
                                        <MapContainer 
                                            center={[Number(profile.latitude), Number(profile.longitude)]} 
                                            zoom={10} 
                                            scrollWheelZoom={false}
                                            dragging={false}
                                            zoomControl={true}
                                            className="h-full w-full rounded-lg relative z-0"
                                        >
                                            <TileLayer
                                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                            />
                                            <Marker position={[Number(profile.latitude), Number(profile.longitude)]} />
                                            {profile.service_radius && (
                                                <Circle
                                                    center={[Number(profile.latitude), Number(profile.longitude)]}
                                                    radius={Number(profile.service_radius) * 1000}
                                                    pathOptions={{ color: '#4f46e5', fillColor: '#4f46e5', fillOpacity: 0.2 }}
                                                />
                                            )}
                                        </MapContainer>
                                        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-sm text-xs font-bold text-indigo-700 z-[400] pointer-events-none border border-indigo-100">
                                            Service Area: {profile.service_radius}km
                                        </div>
                                    </div>
                                )}
                                <div className="md:col-span-2 bg-slate-50 p-5 rounded-xl border border-slate-100">
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">About Me</label>
                                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{profile.bio || 'No bio provided'}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Reviews Section */}
                {displayUser?.role?.toLowerCase() !== 'admin' && ratings.length > 0 && (
                    <div className="card">
                        <div className="flex items-center justify-between mb-5 border-b border-gray-100 pb-3">
                            <h3 className="text-xl font-bold text-gray-900">Client Reviews</h3>
                            <span className="bg-yellow-100 text-yellow-800 text-sm font-bold px-3 py-1 rounded-full">{Number(averageRating || 0).toFixed(1)} Average</span>
                        </div>
                        <div className="space-y-6">
                            {ratings.slice(0, 5).map((rating) => (
                                <div key={rating.id} className="border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-600">
                                                {rating.reviewer_name?.charAt(0) || 'A'}
                                            </div>
                                            <div>
                                                <span className="font-bold text-gray-900 block">
                                                    {rating.reviewer_name || 'Anonymous Client'}
                                                </span>
                                                <span className="text-yellow-500 text-sm tracking-widest">
                                                    {'★'.repeat(rating.rating)}{'☆'.repeat(5 - rating.rating)}
                                                </span>
                                            </div>
                                        </div>
                                        <span className="text-xs font-medium text-slate-400 bg-slate-100 px-2 py-1 rounded">
                                            {new Date(rating.timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })}
                                        </span>
                                    </div>
                                    <p className="text-slate-700 italic pl-12">"{rating.review}"</p>
                                </div>
                            ))}
                        </div>
                        {ratings.length > 5 && (
                            <Link to={`/ratings/${displayUser.id}`} className="mt-6 block text-center w-full py-2 bg-slate-50 hover:bg-slate-100 font-semibold text-slate-600 rounded-lg transition-colors">
                                Load all {ratings.length} reviews &darr;
                            </Link>
                        )}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default ViewProfile;
