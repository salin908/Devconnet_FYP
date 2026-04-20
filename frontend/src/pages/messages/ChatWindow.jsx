import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { messageApi } from '../../api';

const ChatWindow = () => {
    const { userId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [recentChats, setRecentChats] = useState([]);
    const messagesEndRef = useRef(null);

    // Scroll to bottom when messages update
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                // Fetch recent chats for the sidebar
                const recents = await messageApi.getRecentConversations();
                setRecentChats(recents.conversations || []);

                // If we are looking at a specific user, fetch those messages
                if (userId) {
                    const history = await messageApi.getConversationHistory(userId);
                    setMessages(history.conversation || []);

                    // Mark as read
                    await messageApi.markAsRead(userId);
                }
            } catch (error) {
                console.error('Failed to load chat data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchInitialData();
    }, [userId]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !userId) return;

        try {
            const result = await messageApi.sendMessage({
                receiver_id: userId,
                content: newMessage
            });

            setMessages(prev => [...prev, result.data]);
            setNewMessage('');
        } catch (error) {
            console.error('Failed to send message:', error);
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-7xl mx-auto h-[calc(100vh-100px)] flex bg-white rounded-lg shadow overflow-hidden">

                {/* Sidebar (Recent Chats) */}
                <div className="w-1/3 border-r bg-gray-50 flex flex-col">
                    <div className="p-4 border-b bg-white">
                        <h2 className="text-xl font-bold text-gray-800">Messages</h2>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {loading && !userId ? (
                            <p className="p-4 text-center text-gray-500">Loading...</p>
                        ) : recentChats.length === 0 ? (
                            <p className="p-4 text-center text-gray-500">No recent conversations.</p>
                        ) : (
                            recentChats.map(chat => (
                                <div
                                    key={chat.user.id}
                                    onClick={() => navigate(`/messages/${chat.user.id}`)}
                                    className={`p-4 border-b cursor-pointer hover:bg-indigo-50 transition-colors ${userId === String(chat.user.id) ? 'bg-indigo-100' : ''}`}
                                >
                                    <div className="flex justify-between">
                                        <h3 className="font-semibold text-gray-800">{chat.user.username || 'User'}</h3>
                                        {chat.user.role && (
                                            <span className="text-xs bg-gray-200 text-gray-600 px-2 rounded-full h-5 flex items-center capitalize">{chat.user.role}</span>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-500 truncate mt-1">
                                        {chat.lastMessage.content}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Main Chat Area */}
                <div className="w-2/3 flex flex-col bg-white">
                    {userId ? (
                        <>
                            {/* Chat Header */}
                            <div className="p-4 border-b bg-white">
                                <h2 className="text-lg font-bold text-gray-800">Chat Session</h2>
                            </div>

                            {/* Message List */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                {messages.length === 0 ? (
                                    <p className="text-center text-gray-500 mt-10">Say hello!</p>
                                ) : (
                                    messages.map(msg => {
                                        const isMe = msg.sender_id === user?.id;
                                        return (
                                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                <div className={`max-w-[70%] rounded-lg p-3 ${isMe ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-bl-none'}`}>
                                                    <p>{msg.content}</p>
                                                    <p className={`text-xs mt-1 ${isMe ? 'text-indigo-200' : 'text-gray-400'}`}>
                                                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Message Input */}
                            <div className="p-4 border-t bg-gray-50">
                                <form onSubmit={handleSendMessage} className="flex space-x-2">
                                    <input
                                        type="text"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        placeholder="Type your message..."
                                        className="flex-1 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 py-2 px-4"
                                    />
                                    <button
                                        type="submit"
                                        disabled={!newMessage.trim()}
                                        className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                                    >
                                        Send
                                    </button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-gray-500 flex-col">
                            <svg className="w-16 h-16 mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                            <p className="text-xl">Select a conversation to start chatting</p>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default ChatWindow;
