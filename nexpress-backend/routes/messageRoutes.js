const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const User = require('../models/User');
const { auth, adminAuth } = require('../middleware/auth');

// Send message
router.post('/', auth, async (req, res) => {
    try {
        // Find admin user as receiver
        const admin = await User.findOne({ role: 'admin' });
        if (!admin) {
            return res.status(404).json({ message: 'No admin found' });
        }

        const message = new Message({
            sender: req.user.id,
            receiver: admin._id,
            subject: req.body.subject,
            message: req.body.message
        });

        await message.save();
        res.status(201).json(message);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get user's messages
router.get('/my-messages', auth, async (req, res) => {
    try {
        const messages = await Message.find({
            $or: [
                { sender: req.user.id },
                { receiver: req.user.id }
            ]
        })
        .populate('sender', 'name email')
        .populate('receiver', 'name email')
        .sort({ createdAt: -1 });
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get all messages (admin)
router.get('/all', adminAuth, async (req, res) => {
    try {
        const messages = await Message.find()
            .populate('sender', 'name email')
            .populate('receiver', 'name email')
            .sort({ createdAt: -1 });
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Reply to message (admin)
router.post('/:id/reply', adminAuth, async (req, res) => {
    try {
        const originalMessage = await Message.findById(req.params.id);
        if (!originalMessage) {
            return res.status(404).json({ message: 'Message not found' });
        }

        const reply = new Message({
            sender: req.user.id,
            receiver: originalMessage.sender,
            subject: `Re: ${originalMessage.subject}`,
            message: req.body.message
        });

        await reply.save();
        res.status(201).json(reply);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;