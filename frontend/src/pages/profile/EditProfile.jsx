import React from 'react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { profileApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import LocationPicker from '../../components/profile/LocationPicker';

const EditProfile = () => {
    const { user, updateUser } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [formData, setFormData] = useState({
        username: user?.username || '',
        email: user?.email || '',
        // Client fields
        company_name: '',
        contact_number: '',
        whatsapp_number: '',
        client_location: '',
        client_bio: '',
        // Developer fields
        skills: [],
        hourly_rate: '',
        experience_years: '',
        developer_location: '',
        developer_bio: '',
        work_preference: 'remote',
        availability_status: 'available',
        service_radius: 50,
        latitude: null,
        longitude: null,
    });

    const [skillInput, setSkillInput] = useState('');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await profileApi.getProfile();
            const profile = response.profile || {};
            setFormData(prev => ({
                ...prev,
                username: profile.user?.username || user?.username || prev.username,
                email: profile.user?.email || user?.email || prev.email,
                // Client
                company_name: profile.company_name || '',
                contact_number: profile.contact_number || profile.phone || '',
                whatsapp_number: profile.whatsapp_number || '',
                client_location: profile.location || profile.address || '',
                client_bio: profile.client_bio || profile.bio || '',
                // Developer
                skills: profile.skills ? (typeof profile.skills === 'string' ? JSON.parse(profile.skills) : profile.skills) : [],
                hourly_rate: profile.hourly_rate || '',
                experience_years: profile.experience_years || '',
                developer_location: profile.address || '',
                developer_bio: profile.bio || '',
                work_preference: profile.work_preference || 'remote',
                availability_status: profile.availability_status || 'available',
                service_radius: profile.service_radius || 50,
                latitude: profile.latitude || null,
                longitude: profile.longitude || null,
            }));
        } catch (error) {
            console.error('Failed to fetch profile:', error);
            if (error.response?.status === 404) {
               // If profile not found, ensure basic items stay populated
               setFormData(prev => ({
                   ...prev,
                   username: user?.username || '',
                   email: user?.email || ''
               }));
            } else {
                setError('Failed to load profile');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAddSkill = () => {
        if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
            setFormData({
                ...formData,
                skills: [...formData.skills, skillInput.trim()]
            });
            setSkillInput('');
        }
    };

    const handleRemoveSkill = (skillToRemove) => {
        setFormData({
            ...formData,
            skills: formData.skills.filter(skill => skill !== skillToRemove)
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setSaving(true);

        try {
            const profileData = {
                username: formData.username,
                email: formData.email,
            };

            if (user?.role?.toLowerCase() === 'client') {
                profileData.company_name = formData.company_name;
                profileData.phone = formData.contact_number; // Changed to 'phone' to match backend
                profileData.whatsapp_number = formData.whatsapp_number;
                profileData.address = formData.client_location; // Changed to 'address' to match backend
                profileData.bio = formData.client_bio;
            } else if (user?.role?.toLowerCase() === 'developer') {
                profileData.skills = JSON.stringify(formData.skills);
                profileData.hourly_rate = parseFloat(formData.hourly_rate) || 0;
                profileData.experience_years = parseInt(formData.experience_years) || 0;
                profileData.whatsapp_number = formData.whatsapp_number;
                profileData.address = formData.developer_location;
                profileData.bio = formData.developer_bio;
                profileData.work_preference = formData.work_preference;
                profileData.availability_status = formData.availability_status;
                profileData.service_radius = parseInt(formData.service_radius) || 50;
                profileData.latitude = formData.latitude;
                profileData.longitude = formData.longitude;
            }

            const response = await profileApi.updateProfile(profileData);
            if (response.user) {
                updateUser(response.user);
            }
            setSuccess('Profile updated successfully!');
            setTimeout(() => navigate('/profile'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setSaving(false);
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

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">Edit Profile</h1>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                            {success}
                        </div>
                    )}

                    {/* Basic Information */}
                    <div className="card border-t-4 border-primary-500 shadow-sm">
                        <div className="flex items-center mb-6">
                            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center mr-4">
                                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">Basic Information</h2>
                                <p className="text-sm text-slate-500">Update your core account details</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                                    Username
                                </label>
                                <input
                                    type="text"
                                    id="username"
                                    name="username"
                                    className="input-field"
                                    value={formData.username}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    className="input-field bg-gray-100 cursor-not-allowed text-gray-500"
                                    value={formData.email}
                                    readOnly
                                    disabled
                                />
                                <p className="text-xs text-gray-500 mt-1">If you need to change your email, please contact support.</p>
                            </div>
                        </div>
                    </div>

                    {/* Client-specific fields */}
                    {user?.role?.toLowerCase() === 'client' && (
                        <div className="card border-t-4 border-indigo-500 shadow-sm">
                            <div className="flex items-center mb-6">
                                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center mr-4">
                                    <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-800">Client Profile</h2>
                                    <p className="text-sm text-slate-500">Public information that developers will see</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="company_name" className="block text-sm font-medium text-gray-700 mb-1">
                                        Company / Personal Brand Name
                                    </label>
                                    <input
                                        type="text"
                                        id="company_name"
                                        name="company_name"
                                        className="input-field"
                                        value={formData.company_name}
                                        onChange={handleChange}
                                        placeholder="e.g. Acme Corp or John Doe"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="whatsapp_number" className="block text-sm font-medium text-gray-700 mb-1">
                                        WhatsApp Number
                                    </label>
                                    <input
                                        type="tel"
                                        id="whatsapp_number"
                                        name="whatsapp_number"
                                        className="input-field"
                                        value={formData.whatsapp_number}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div>
                                    <label htmlFor="client_location" className="block text-sm font-medium text-gray-700 mb-1">
                                        Location / Address
                                    </label>
                                    <input
                                        type="text"
                                        id="client_location"
                                        name="client_location"
                                        className="input-field"
                                        value={formData.client_location}
                                        onChange={handleChange}
                                        placeholder="e.g. Kathmandu, Nepal"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label htmlFor="client_bio" className="block text-sm font-medium text-gray-700 mb-1">
                                        Bio
                                    </label>
                                    <textarea
                                        id="client_bio"
                                        name="client_bio"
                                        rows="4"
                                        className="input-field"
                                        value={formData.client_bio}
                                        onChange={handleChange}
                                        placeholder="Tell us about your company..."
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Developer-specific fields */}
                    {user?.role?.toLowerCase() === 'developer' && (
                        <div className="card border-t-4 border-accent-500 shadow-sm">
                            <div className="flex items-center mb-6">
                                <div className="w-10 h-10 rounded-full bg-accent-100 flex items-center justify-center mr-4">
                                    <svg className="w-6 h-6 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-800">Professional Setup</h2>
                                    <p className="text-sm text-slate-500">Showcase your skills and preferences to clients</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="experience_years" className="block text-sm font-medium text-gray-700 mb-1">
                                        Years of Experience
                                    </label>
                                    <input
                                        type="number"
                                        id="experience_years"
                                        name="experience_years"
                                        className="input-field"
                                        value={formData.experience_years}
                                        onChange={handleChange}
                                        min="0"
                                        required
                                    />
                                </div>
                                <div>
                                    <label htmlFor="hourly_rate" className="block text-sm font-medium text-gray-700 mb-1">
                                        Hourly Rate (NPR)
                                    </label>
                                    <input
                                        type="number"
                                        id="hourly_rate"
                                        name="hourly_rate"
                                        className="input-field"
                                        value={formData.hourly_rate}
                                        onChange={handleChange}
                                        min="0"
                                        step="0.01"
                                        required
                                    />
                                </div>
                                <div>
                                    <label htmlFor="developer_location" className="block text-sm font-medium text-gray-700 mb-1">
                                        Location Name (City, Country)
                                    </label>
                                    <div className="flex space-x-2">
                                        <input
                                            type="text"
                                            id="developer_location"
                                            name="developer_location"
                                            className="input-field flex-1"
                                            value={formData.developer_location}
                                            onChange={handleChange}
                                            required
                                            onKeyPress={async (e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    if (!formData.developer_location) return;
                                                    try {
                                                        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(formData.developer_location)}`);
                                                        const data = await res.json();
                                                        if (data && data.length > 0) {
                                                            setFormData(prev => ({
                                                                ...prev,
                                                                latitude: data[0].lat,
                                                                longitude: data[0].lon
                                                            }));
                                                        }
                                                    } catch (err) { console.error(err); }
                                                }
                                            }}
                                            placeholder="e.g. Kathmandu, Nepal"
                                        />
                                        <button
                                            type="button"
                                            className="btn-secondary px-3"
                                            onClick={async () => {
                                                if (!formData.developer_location) return;
                                                try {
                                                    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(formData.developer_location)}`);
                                                    const data = await res.json();
                                                    if (data && data.length > 0) {
                                                        setFormData(prev => ({
                                                            ...prev,
                                                            latitude: data[0].lat,
                                                            longitude: data[0].lon
                                                        }));
                                                    }
                                                } catch (err) { console.error(err); }
                                            }}
                                        >
                                            Search
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="whatsapp_number" className="block text-sm font-medium text-gray-700 mb-1">
                                        WhatsApp Number
                                    </label>
                                    <input
                                        type="tel"
                                        id="whatsapp_number"
                                        name="whatsapp_number"
                                        className="input-field"
                                        value={formData.whatsapp_number}
                                        onChange={handleChange}
                                        placeholder="e.g. +977 98..."
                                    />
                                </div>
                                <div>
                                    <label htmlFor="work_preference" className="block text-sm font-medium text-gray-700 mb-1">
                                        Work Preference
                                    </label>
                                    <select
                                        id="work_preference"
                                        name="work_preference"
                                        className="input-field bg-white"
                                        value={formData.work_preference}
                                        onChange={handleChange}
                                    >
                                        <option value="remote">Remote Only</option>
                                        <option value="local">Local Only</option>
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="availability_status" className="block text-sm font-medium text-gray-700 mb-1">
                                        Availability Status
                                    </label>
                                    <select
                                        id="availability_status"
                                        name="availability_status"
                                        className="input-field bg-white"
                                        value={formData.availability_status}
                                        onChange={handleChange}
                                    >
                                        <option value="available">🟢 Available For Hire</option>
                                        <option value="unavailable">⛔ Unavailable</option>
                                    </select>
                                </div>
                                <div className="animate-fade-in-up md:col-span-2">
                                    {formData.work_preference === 'local' && (
                                        <>
                                            <div className="md:w-full mb-6">
                                                <label htmlFor="service_radius" className="block text-sm font-medium text-gray-700 mb-2">
                                                    Service Area Radius: {formData.service_radius} km (Max 30km)
                                                </label>
                                                <div className="flex items-center space-x-4">
                                                    <input
                                                        type="range"
                                                        id="service_radius_slider"
                                                        name="service_radius"
                                                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                                        value={formData.service_radius}
                                                        onChange={handleChange}
                                                        min="1"
                                                        max="30"
                                                    />
                                                    <input
                                                        type="number"
                                                        id="service_radius"
                                                        name="service_radius"
                                                        className="input-field w-24 text-center"
                                                        value={formData.service_radius}
                                                        onChange={handleChange}
                                                        min="1"
                                                        max="30"
                                                    />
                                                </div>
                                            </div>
                                            
                                            <label className="block text-sm font-medium text-gray-700 mb-2 mt-4 border-t border-gray-100 pt-4">
                                                Map Location (Search your location above, or click map to set)
                                            </label>
                                            <LocationPicker 
                                                latitude={formData.latitude}
                                                longitude={formData.longitude}
                                                radius={formData.service_radius}
                                                onLocationChange={(lat, lng) => setFormData({...formData, latitude: lat, longitude: lng})}
                                                onAddressFetched={(addressStr) => setFormData(prev => ({...prev, developer_location: addressStr}))}
                                            />
                                        </>
                                    )}
                                </div>
                                <div className="md:col-span-2">
                                    <label htmlFor="developer_bio" className="block text-sm font-medium text-gray-700 mb-1">
                                        Bio
                                    </label>
                                    <textarea
                                        id="developer_bio"
                                        name="developer_bio"
                                        rows="4"
                                        className="input-field"
                                        value={formData.developer_bio}
                                        onChange={handleChange}
                                        placeholder="Tell us about yourself and your experience..."
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end space-x-4">
                        <button
                            type="button"
                            onClick={() => navigate('/profile')}
                            className="btn-secondary"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </DashboardLayout>
    );
};

export default EditProfile;

