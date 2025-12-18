const express = require('express');
const router = express.Router();
const transactionService = require('../../services/transactionService');
const checkAuth = require('../../middlewares/authMiddleware');

// Middleware to check authentication
router.use(checkAuth);

// GET all transactions
router.get('/', async (req, res) => {
    try {
        const { userId } = req.user;
        const transactions = await transactionService.getTransactionsByUserId(userId);
        res.status(200).json(transactions);
    } catch (error) {
        res.status(500).json({ error: 'Failed to get transactions', message: error.message });
    }
});

// POST a new transaction
router.post('/', async (req, res) => {
    try {
        const { userId } = req.user;
        const newTransaction = await transactionService.createTransaction(userId, req.body);
        res.status(201).json(newTransaction);
    } catch (error) {
        res.status(400).json({ error: 'Invalid transaction data', message: error.message });
    }
});

// PUT to update an existing transaction
router.put('/:id', async (req, res) => {
    try {
        const { userId } = req.user;
        const updatedTransaction = await transactionService.updateTransactionById(userId, req.params.id, req.body);
        if (!updatedTransaction) {
            return res.status(404).json({ error: 'Transaction not found' });
        }
        res.status(200).json(updatedTransaction);
    } catch (error) {
        res.status(400).json({ error: 'Invalid transaction data', message: error.message });
    }
});

// DELETE a transaction
router.delete('/:id', async (req, res) => {
    try {
        const { userId } = req.user;
        const deleted = await transactionService.deleteTransactionById(userId, req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: 'Transaction not found' });
        }
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete transaction', message: error.message });
    }
});

module.exports = router;
```
This file defines routes for handling transactions using Express.js. Each route is associated with one of four HTTP methods (`GET`, `POST`, `PUT`, `DELETE`) and utilizes the `checkAuth` middleware to ensure that only authenticated users can access these routes. The routes interact with a transaction service (`../../services/transactionService.js`) to perform operations on the database. Incoming requests trigger these operations in sequence, which might involve fetching user-specific transactions, creating new ones, updating existing transactions, or deleting them. Each operation has its own error handling logic to respond appropriately in case of failures.