import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { messageApi, profileApi, jobApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const Conversations = () => {
    const { userId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const negotiateJobId = searchParams.get('negotiate');
    const { success, error: toastError } = useToast();
    
    const [recentChats, setRecentChats] = useState([]);
    const [chatHistory, setChatHistory] = useState([]);
    const [activeUser, setActiveUser] = useState(null);
    const [newMessage, setNewMessage] = useState('');
    const [loadingChats, setLoadingChats] = useState(true);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [sending, setSending] = useState(false);
    const [activeJob, setActiveJob] = useState(null);
    
    const messagesEndRef = useRef(null);

    // Initial load for sidebar
    useEffect(() => {
        fetchRecentChats();
    }, []);

    // Load active conversation & polling
    useEffect(() => {
        if (userId) {
            fetchActiveConversation(userId);
            fetchActiveJob(userId);
            
            // Poll for new messages every 5 seconds
            const interval = setInterval(() => {
                fetchConversationHistorySilently(userId);
            }, 5000);
            return () => clearInterval(interval);
        } else {
            setActiveUser(null);
            setChatHistory([]);
            setActiveJob(null);
        }
    }, [userId]);

    const prevChatLengthRef = useRef(0);

    // Scroll to bottom when history updates
    useEffect(() => {
        if (chatHistory.length > prevChatLengthRef.current) {
            setTimeout(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: prevChatLengthRef.current === 0 ? 'auto' : 'smooth' });
            }, 100);
        }
        prevChatLengthRef.current = chatHistory.length;
    }, [chatHistory]);

    useEffect(() => {
        prevChatLengthRef.current = 0;
    }, [userId]);

    const fetchActiveJob = async (targetUserId) => {
        try {
            const res = await jobApi.getMyJobs();
            const jobs = res.jobs || [];
            const job = jobs.find(j => 
                (j.client_id?.toString() === targetUserId || j.developer_id?.toString() === targetUserId || 
                 j.client?.id?.toString() === targetUserId || j.developer?.id?.toString() === targetUserId) && 
                (j.status !== 'cancelled' && j.status !== 'completed' && j.status !== 'rejected')
            );
            setActiveJob(job || null);
        } catch (err) {
            console.error("Failed to fetch active job", err);
        }
    };

    const fetchRecentChats = async () => {
        try {
            const res = await messageApi.getRecentConversations();
            setRecentChats(res.conversations || []);
        } catch (error) {
            console.error('Failed to fetch recent chats', error);
        } finally {
            setLoadingChats(false);
        }
    };

    const fetchActiveConversation = async (targetId) => {
        setLoadingHistory(true);
        try {
            // Check if we need to fetch user profile if they aren't in recent chats
            const existingChat = recentChats.find(c => c.user.id.toString() === targetId);
            if (existingChat) {
                setActiveUser(existingChat.user);
            } else {
                const profileRes = await profileApi.getPublicProfile(targetId);
                setActiveUser({ id: targetId, username: profileRes.user.username, role: profileRes.user.role });
            }

            const res = await messageApi.getConversationHistory(targetId);
            setChatHistory(res.conversation || []);
            
            // Mark as read immediately
            await messageApi.markAsRead(targetId);
        } catch (error) {
            console.error('Failed to fetch conversation', error);
        } finally {
            setLoadingHistory(false);
        }
    };

    const fetchConversationHistorySilently = async (targetId) => {
        try {
            const res = await messageApi.getConversationHistory(targetId);
            setChatHistory(res.conversation || []);
            // Mark as read while window is active
            await messageApi.markAsRead(targetId);
            // Silently poll the active job to ensure the context banner updates instantly
            fetchActiveJob(targetId);
        } catch (error) {
            // Ignore polling errors to prevent annoying popups
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !userId) return;

        setSending(true);
        try {
            const res = await messageApi.sendMessage({
                receiver_id: userId,
                content: newMessage.trim()
            });
            // Optimistically append message
            setChatHistory([...chatHistory, res.data]);
            setNewMessage('');
            // Refresh sidebar to bump this chat to top
            fetchRecentChats();
        } catch (error) {
            toastError(error.response?.data?.message || 'Failed to send message');
        } finally {
            setSending(false);
        }
    };

    const findRelevantJobId = async () => {
        if (negotiateJobId) return negotiateJobId;
        try {
            const res = await jobApi.getMyJobs();
            const jobs = res.jobs || [];
            const job = jobs.find(j => 
                (j.client_id?.toString() === userId || j.developer_id?.toString() === userId || 
                 j.client?.id?.toString() === userId || j.developer?.id?.toString() === userId) && 
                (j.status === 'pending_acceptance' || j.status === 'open')
            );
            return job ? job.id : null;
        } catch (err) {
            console.error("Failed to fetch jobs", err);
            return null;
        }
    };

    const handleAcceptOffer = async (msg) => {
        const targetJobId = await findRelevantJobId();
        if (!targetJobId) {
            toastError("No pending job found with this user to accept.");
            return;
        }

        try {
            // Extract numerical budget from message
            let finalBudget = null;
            if (msg && msg.content) {
                const priceMatch = msg.content.match(/(?:Rs\.?|NPR)\s*(\d+)/i);
                if (priceMatch) {
                    finalBudget = priceMatch[1];
                } else {
                    const match = msg.content.match(/\d+/);
                    if (match) finalBudget = match[0];
                }
            }

            await jobApi.acceptJob(targetJobId, finalBudget);
            
            // Send an automated message so the other user has visual confirmation in chat
            if (userId) {
                const autoMsgContent = finalBudget 
                    ? `*(System Message)*: The negotiation price of NPR ${finalBudget} has been formally accepted. Please proceed to escrow payment.` 
                    : `*(System Message)*: The initial job request has been formally accepted. Please proceed to escrow payment.`;
                
                await messageApi.sendMessage({
                    receiver_id: userId,
                    content: autoMsgContent
                });
                
                // Instantly update our own local UI
                fetchActiveJob(userId);
                const msgRes = await messageApi.getConversationHistory(userId);
                setChatHistory(msgRes.conversation || []);
            }
            
            if (user?.role === 'client') {
                success('Offer accepted! Proceeding to payment...');
                navigate(`/payments/job/${targetJobId}`);
            } else {
                success('Offer accepted! Waiting for client to verify and make payment.');
                navigate('/jobs/my-jobs');
            }
        } catch (err) {
            toastError(err.response?.data?.message || 'Failed to accept offer');
        }
    };

    const handleDeclineOffer = async () => {
        const targetJobId = await findRelevantJobId();
        if (!targetJobId) {
            toastError("No pending job found with this user to decline.");
            return;
        }

        try {
            await jobApi.rejectJob(targetJobId);
            success('Offer declined successfully');
            navigate('/jobs/my-jobs');
        } catch (err) {
            toastError(err.response?.data?.message || 'Failed to decline offer');
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-6xl mx-auto h-[calc(100vh-8rem)] min-h-[600px] flex flex-col md:flex-row gap-4 md:gap-6 px-2 md:px-0">
                
                {/* Sidebar - Contacts List */}
                <div className={`${userId ? 'hidden md:flex' : 'flex'} w-full md:w-1/3 bg-white rounded-xl shadow-sm border border-slate-200 flex-col overflow-hidden h-full`}>
                    <div className="p-4 border-b border-slate-200 bg-slate-50 shrink-0">
                        <h2 className="text-xl font-bold text-slate-800">Messages</h2>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto">
                        {loadingChats ? (
                            <div className="p-6 text-center text-slate-400">Loading chats...</div>
                        ) : recentChats.length === 0 ? (
                            <div className="p-6 text-center text-slate-500">
                                <span className="block text-2xl mb-2">📬</span>
                                No recent conversations.
                            </div>
                        ) : (
                            recentChats.map((chat) => (
                                <Link 
                                    key={chat.user.id} 
                                    to={`/messages/${chat.user.id}`}
                                    className={`flex items-center p-4 border-b border-slate-100 hover:bg-slate-50 transition-colors ${userId === chat.user.id.toString() ? 'bg-indigo-50 border-indigo-100' : ''}`}
                                >
                                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-indigo-100 to-primary-100 text-indigo-700 font-bold flex items-center justify-center text-lg">
                                        {chat.user.username?.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="ml-4 flex-1 overflow-hidden">
                                        <div className="flex justify-between items-baseline">
                                            <h3 className="text-sm font-semibold text-slate-900 truncate">{chat.user.username}</h3>
                                            <span className="text-xs text-slate-400">{chat.lastMessage?.created_at ? new Date(chat.lastMessage.created_at).toLocaleDateString() : ''}</span>
                                        </div>
                                        <p className={`text-sm mt-1 truncate ${!chat.lastMessage?.is_read && chat.lastMessage?.receiver_id === user?.id ? 'text-indigo-600 font-semibold' : 'text-slate-500'}`}>
                                            {chat.lastMessage?.sender_id === user?.id ? 'You: ' : ''}{chat.lastMessage?.content || 'New chat started!'}
                                        </p>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>

                {/* Main Chat Interface */}
                <div className={`${!userId ? 'hidden md:flex' : 'flex'} w-full md:w-2/3 bg-white rounded-xl shadow-sm border border-slate-200 flex-col overflow-hidden h-full relative`}>
                    {!userId ? (
                        <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 text-slate-400 p-6 text-center">
                            <svg className="w-16 h-16 mb-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                            <p className="text-lg">Select a conversation or start a new message</p>
                        </div>
                    ) : (
                        <>
                            {/* Chat Header */}
                            <div className="p-4 border-b border-slate-200 bg-white flex justify-between items-center shadow-sm z-10 shrink-0">
                                <div className="flex items-center">
                                    <button 
                                        onClick={() => navigate('/messages')} 
                                        className="md:hidden mr-3 p-1.5 -ml-2 text-slate-500 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 rounded-lg focus:outline-none transition-colors shrink-0"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
                                    </button>
                                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0">
                                        {activeUser?.username?.charAt(0).toUpperCase() || 'U'}
                                    </div>
                                    <div className="ml-3">
                                        <h2 className="text-lg font-bold text-slate-800">{activeUser?.username || 'Loading...'}</h2>
                                        <p className="text-xs font-medium text-slate-500 capitalize">{activeUser?.role || 'User'}</p>
                                    </div>
                                </div>
                                <Link to={`/profile/user/${userId}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors">
                                    View Profile
                                </Link>
                            </div>

                            {/* Job Context & Payment Banner */}
                            {activeJob && (
                                <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-indigo-100 p-3 flex flex-col sm:flex-row justify-between items-start sm:items-center px-4 sm:px-6 shadow-inner shrink-0 gap-3 sm:gap-0">
                                    <div className="flex flex-col flex-1 pb-1 sm:pr-4">
                                        <div className="flex flex-wrap items-center">
                                            <span className="font-bold text-indigo-900 truncate max-w-[140px] sm:max-w-xs">{activeJob.title}</span>
                                            <span className="ml-2 text-xs font-semibold text-indigo-700 bg-white px-2 py-0.5 rounded-md shadow-sm border border-indigo-100 shrink-0">
                                                {Number(activeJob.budget) > 0 ? `Budget: NPR ${activeJob.budget}` : 'Pending Negotiation'}
                                            </span>
                                        </div>
                                        {activeJob.description && (
                                            <p className="text-xs font-medium text-slate-500 mt-1.5 line-clamp-1 max-w-[280px] sm:max-w-md break-words border-l-2 border-indigo-200 pl-2">
                                                {activeJob.description}
                                            </p>
                                        )}
                                        <Link to={`/jobs/${activeJob.id}`} className="text-[10px] sm:text-xs font-bold text-indigo-600 mt-1 hover:text-indigo-800 underline max-w-max transition-colors">
                                            View Complete Request Details &rarr;
                                        </Link>
                                    </div>
                                    <div className="flex items-center w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
                                        {activeJob.status === 'accepted' && activeJob.payment_status !== 'paid_escrow' && user?.role === 'client' && (
                                            <button 
                                                onClick={() => navigate(`/payments/job/${activeJob.id}`)}
                                                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-lg shadow-sm transition-transform active:scale-95 flex items-center"
                                            >
                                                <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                                                Pay NPR {activeJob.budget} to Escrow
                                            </button>
                                        )}
                                        {activeJob.status === 'accepted' && activeJob.payment_status !== 'paid_escrow' && user?.role === 'developer' && (
                                            <span className="text-sm font-medium text-amber-700 bg-amber-100 border border-amber-200 px-3 py-1 rounded-full flex items-center">
                                                <div className="w-2 h-2 rounded-full bg-amber-500 mr-2 animate-pulse"></div>
                                                Waiting for escrow payment...
                                            </span>
                                        )}
                                        {activeJob.payment_status === 'paid_escrow' && (
                                            <span className="text-sm font-bold text-emerald-700 bg-emerald-100 border border-emerald-200 px-3 py-1 rounded-full flex items-center">
                                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                                Funded in Escrow
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Messages Container */}
                            <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50 space-y-4">
                                {loadingHistory ? (
                                    <div className="flex justify-center p-4"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div></div>
                                ) : (() => {
                                    const filteredHistory = activeJob 
                                        ? chatHistory.filter(msg => new Date(msg.created_at) >= new Date(activeJob.created_at))
                                        : chatHistory;

                                    if (filteredHistory.length === 0) {
                                        return (
                                            <div className="text-center text-slate-500 mt-10">
                                                <p>No messages yet for this context. Say hello!</p>
                                            </div>
                                        );
                                    }

                                    const isNegotiable = activeJob ? (activeJob.status === 'pending_acceptance' || activeJob.status === 'open') : true;

                                    return filteredHistory.map((msg, index) => {
                                        const isMe = msg.sender_id === user?.id;
                                        return (
                                            <div key={msg.id || index} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                <div className={`max-w-[80%] rounded-2xl px-5 py-3 shadow-sm ${
                                                    isMe 
                                                    ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded-tr-none' 
                                                    : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                                                }`}>
                                                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                                    
                                                    {(!isMe && isNegotiable && (msg.content.includes('Proposed Custom Budget:') || /Rs\.?\s*\d+/i.test(msg.content))) && (
                                                        <div className={`mt-3 flex gap-2 border-t pt-2 ${isMe ? 'border-indigo-500/50 justify-end' : 'border-slate-100 justify-start'}`}>
                                                            <button 
                                                                onClick={(e) => { 
                                                                    e.preventDefault(); 
                                                                    handleAcceptOffer(msg); 
                                                                }} 
                                                                className={`px-4 py-1.5 text-xs font-bold rounded-lg shadow-sm transition-all border ${
                                                                    isMe 
                                                                    ? 'bg-white/10 text-white border-white/20 hover:bg-white/20' 
                                                                    : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                                                                }`}
                                                            >
                                                                Accept
                                                            </button>
                                                            <button 
                                                                onClick={(e) => { 
                                                                    e.preventDefault(); 
                                                                    handleDeclineOffer(); 
                                                                }} 
                                                                className={`px-4 py-1.5 text-xs font-bold rounded-lg shadow-sm transition-all border ${
                                                                    isMe
                                                                    ? 'bg-red-500/20 text-red-50 border-red-500/30 hover:bg-red-500/40'
                                                                    : 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100'
                                                                }`}
                                                            >
                                                                Decline
                                                            </button>
                                                        </div>
                                                    )}

                                                    <div className={`text-[10px] mt-1 text-right ${isMe ? 'text-indigo-200' : 'text-slate-400'}`}>
                                                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                })()}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input Form */}
                            <div className="p-4 bg-white border-t border-slate-200">
                                <form onSubmit={handleSendMessage} className="flex space-x-2">
                                    <input
                                        type="text"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        placeholder={negotiateJobId ? "Type message or propose budget (e.g., Rs. 5000)..." : "Type your message..."}
                                        className="flex-1 input-field border-slate-200 bg-slate-50 focus:bg-white transition-colors py-3"
                                        disabled={sending}
                                    />
                                    <button
                                        type="submit"
                                        disabled={!newMessage.trim() || sending}
                                        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-all shadow-sm hover:shadow active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center"
                                    >
                                        {sending ? '...' : (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                                        )}
                                    </button>
                                </form>
                            </div>

                            {/* Negotiation Quick Actions Removed - Decisions are made inline on message bubbles */}
                        </>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default Conversations;
