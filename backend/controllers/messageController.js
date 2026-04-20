import { Message } from '../models/MessageModel.js';
import { User } from '../models/UserModel.js';
import { sequelize } from '../lib/db.js';
import { Op } from 'sequelize';

// Send a message
export const sendMessage = async (req, res) => {
    try {
        const body = req.body || {};
        const { content } = body;
        const receiver_id = body.receiver_id || body.receiverId;
        const job_id = body.job_id || body.jobId;
        const sender_id = req.user.id;

        if (!receiver_id || !content) {
            return res.status(400).json({ message: 'Receiver ID and content are required' });
        }

        // Verify receiver exists
        const receiver = await User.findByPk(receiver_id);
        if (!receiver) {
            return res.status(404).json({ message: 'Receiver not found' });
        }

        const messageData = {
            sender_id,
            receiver_id,
            content
        };

        if (job_id) {
            messageData.job_id = job_id;
        }

        const message = await Message.create(messageData);

        // Fetch back with associations for immediate return
        const sentMessage = await Message.findByPk(message.id, {
            include: [
                { model: User, as: 'sender', attributes: ['id', 'username'] },
                { model: User, as: 'receiver', attributes: ['id', 'username'] }
            ]
        });

        res.status(201).json({ message: 'Message sent', data: sentMessage });
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({ message: 'Server error: ' + error.message, stack: error.stack });
    }
};

// Get conversation history with a specific user
export const getConversationHistory = async (req, res) => {
    try {
        const { userId } = req.params; // The other user in the conversation
        const myId = req.user.id;

        const messages = await Message.findAll({
            where: {
                [Op.or]: [
                    { sender_id: myId, receiver_id: userId },
                    { sender_id: userId, receiver_id: myId }
                ]
            },
            include: [
                { model: User, as: 'sender', attributes: ['id', 'username'] },
                { model: User, as: 'receiver', attributes: ['id', 'username'] }
            ],
            order: [['created_at', 'ASC']]
        });

        res.json({ conversation: messages });
    } catch (error) {
        console.error('Get conversation error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get recent conversations for sidebar
export const getRecentConversations = async (req, res) => {
    try {
        const myId = req.user.id;

        // Find all unique users the current user has chatted with
        const messages = await Message.findAll({
            where: {
                [Op.or]: [
                    { sender_id: myId },
                    { receiver_id: myId }
                ]
            },
            order: [['created_at', 'DESC']],
        });

        const contacts = new Map();

        messages.forEach(msg => {
            const contactId = msg.sender_id === myId ? msg.receiver_id : msg.sender_id;
            if (!contacts.has(contactId)) {
                contacts.set(contactId, msg);
            }
        });

        // Resolve user details for the contacts
        const recentChats = [];
        for (const [contactId, lastMsg] of contacts) {
            const user = await User.findByPk(contactId, { attributes: ['id', 'username', 'role'] });
            if (user) {
                recentChats.push({
                    user,
                    lastMessage: lastMsg
                });
            }
        }

        res.json({ conversations: recentChats });
    } catch (error) {
        console.error('Get recent conversations error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Mark conversation as read
export const markAsRead = async (req, res) => {
    try {
        const { senderId } = req.params;
        const myId = req.user.id;

        await Message.update(
            { is_read: true },
            {
                where: {
                    sender_id: senderId,
                    receiver_id: myId,
                    is_read: false
                }
            }
        );

        res.json({ status: 'success' });
    } catch (error) {
        console.error('Mark read error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
