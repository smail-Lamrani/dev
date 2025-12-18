const TransactionService = require('../services/transactionService');

exports.getAllTransactions = async (req, res) => {
  try {
    const transactions = await TransactionService.findAll();
    res.status(200).json(transactions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve transactions', details: error.message });
  }
};

exports.addTransaction = async (req, res) => {
  try {
    const transaction = await TransactionService.create(req.body);
    res.status(201).json(transaction);
  } catch (error) {
    res.status(400).json({ error: 'Failed to add transaction', details: error.message });
  }
};

exports.modifyTransaction = async (req, res) => {
  try {
    const updatedTransaction = await TransactionService.update(req.params.id, req.body);
    if (!updatedTransaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    res.status(200).json(updatedTransaction);
  } catch (error) {
    res.status(400).json({ error: 'Failed to modify transaction', details: error.message });
  }
};

exports.removeTransaction = async (req, res) => {
  try {
    const deletedTransaction = await TransactionService.delete(req.params.id);
    if (!deletedTransaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    res.status(200).json({ message: 'Transaction deleted successfully', data: deletedTransaction });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete transaction', details: error.message });
  }
};