import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import './ExpenseTracker.css';

// Mock API service
const mockExpenseAPI = {
    getExpenses: () => {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve([
                    { id: 1, title: 'Groceries', amount: 85.50, date: '2024-01-15', category: 'Food' },
                    { id: 2, title: 'Gas', amount: 45.00, date: '2024-01-14', category: 'Transport' },
                    { id: 3, title: 'Netflix', amount: 15.99, date: '2024-01-10', category: 'Entertainment' },
                    { id: 4, title: 'Electricity Bill', amount: 120.75, date: '2024-01-05', category: 'Utilities' },
                ]);
            }, 1000);
        });
    }
};

// Category options
const CATEGORIES = ['All', 'Food', 'Transport', 'Entertainment', 'Utilities', 'Healthcare', 'Shopping', 'Other'];

const ExpenseTracker = () => {
    // State for form inputs
    const [formData, setFormData] = useState({
        title: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        category: 'Food'
    });

    // State for expenses list
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('All');
    const [sortBy, setSortBy] = useState('date');

    // Refs for focus management
    const titleInputRef = useRef(null);
    const amountInputRef = useRef(null);

    // Fetch expenses on component mount
    useEffect(() => {
        fetchExpenses();

        // Focus on title input when component mounts
        if (titleInputRef.current) {
            titleInputRef.current.focus();
        }
    }, []);

    const fetchExpenses = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await mockExpenseAPI.getExpenses();
            setExpenses(data);
        } catch (err) {
            setError('Failed to fetch expenses. Please try again.');
            console.error('Error fetching expenses:', err);
        } finally {
            setLoading(false);
        }
    };

    // Handle form input changes
    const handleInputChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'amount' ? (value === '' ? '' : parseFloat(value) || '') : value
        }));
    }, []);

    // Handle form submission
    const handleSubmit = useCallback((e) => {
        e.preventDefault();

        if (!formData.title.trim() || !formData.amount || formData.amount <= 0) {
            setError('Please enter valid title and amount');
            return;
        }

        const newExpense = {
            id: Date.now(),
            ...formData,
            amount: parseFloat(formData.amount)
        };

        setExpenses(prev => [newExpense, ...prev]);

        // Reset form
        setFormData({
            title: '',
            amount: '',
            date: new Date().toISOString().split('T')[0],
            category: 'Food'
        });

        // Focus back to title input
        if (titleInputRef.current) {
            titleInputRef.current.focus();
        }

        setError('');
    }, [formData]);

    // Handle expense deletion
    const handleDeleteExpense = useCallback((id) => {
        setExpenses(prev => prev.filter(expense => expense.id !== id));
    }, []);

    // Memoized filtered and sorted expenses
    const filteredAndSortedExpenses = useMemo(() => {
        let filtered = expenses;

        // Apply category filter
        if (filter !== 'All') {
            filtered = expenses.filter(expense => expense.category === filter);
        }

        // Apply sorting
        return [...filtered].sort((a, b) => {
            switch (sortBy) {
                case 'date':
                    return new Date(b.date) - new Date(a.date);
                case 'amount':
                    return b.amount - a.amount;
                case 'title':
                    return a.title.localeCompare(b.title);
                default:
                    return 0;
            }
        });
    }, [expenses, filter, sortBy]);

    // Memoized total expenses
    const totalExpenses = useMemo(() => {
        return expenses.reduce((total, expense) => total + expense.amount, 0);
    }, [expenses]);

    // Memoized expenses by category
    const expensesByCategory = useMemo(() => {
        const categoryTotals = {};
        expenses.forEach(expense => {
            categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
        });
        return categoryTotals;
    }, [expenses]);

    // Memoized form validation
    const isFormValid = useMemo(() => {
        return formData.title.trim() !== '' &&
            formData.amount > 0 &&
            formData.date !== '';
    }, [formData]);

    return (
        <div className="expense-tracker">
            <header className="app-header">
                <h1>Expense Tracker</h1>
                <div className="total-expenses">
                    <span className="total-label">Total:</span>
                    <span className="total-amount">R{totalExpenses.toFixed(2)}</span>
                </div>
            </header>

            <div className="app-container">
                {/* Form Section */}
                <section className="form-section">
                    <h2>Add New Expense</h2>
                    <form onSubmit={handleSubmit} className="expense-form">
                        <div className="form-group">
                            <label htmlFor="title">Title *</label>
                            <input
                                ref={titleInputRef}
                                type="text"
                                id="title"
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                placeholder="Enter expense title"
                                required
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="amount">Amount (R) *</label>
                                <input
                                    ref={amountInputRef}
                                    type="number"
                                    id="amount"
                                    name="amount"
                                    value={formData.amount}
                                    onChange={handleInputChange}
                                    placeholder="0.00"
                                    min="0.01"
                                    step="0.01"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="date">Date</label>
                                <input
                                    type="date"
                                    id="date"
                                    name="date"
                                    value={formData.date}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="category">Category</label>
                            <select
                                id="category"
                                name="category"
                                value={formData.category}
                                onChange={handleInputChange}
                            >
                                {CATEGORIES.filter(cat => cat !== 'All').map(category => (
                                    <option key={category} value={category}>{category}</option>
                                ))}
                            </select>
                        </div>

                        <button
                            type="submit"
                            className="submit-btn"
                            disabled={!isFormValid}
                        >
                            Add Expense
                        </button>

                        {error && <div className="error-message">{error}</div>}
                    </form>
                </section>

                {/* Controls Section */}
                <section className="controls-section">
                    <div className="filters">
                        <div className="filter-group">
                            <label>Filter by Category:</label>
                            <select
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                                className="filter-select"
                            >
                                {CATEGORIES.map(category => (
                                    <option key={category} value={category}>{category}</option>
                                ))}
                            </select>
                        </div>

                        <div className="filter-group">
                            <label>Sort by:</label>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="filter-select"
                            >
                                <option value="date">Date (Newest)</option>
                                <option value="amount">Amount (Highest)</option>
                                <option value="title">Title (A-Z)</option>
                            </select>
                        </div>
                    </div>

                    {/* Summary Cards */}
                    <div className="summary-cards">
                        <div className="summary-card total-card">
                            <h3>Total Expenses</h3>
                            <p className="summary-amount">R{totalExpenses.toFixed(2)}</p>
                        </div>

                        <div className="summary-card average-card">
                            <h3>Average</h3>
                            <p className="summary-amount">
                                R{expenses.length > 0 ? (totalExpenses / expenses.length).toFixed(2) : '0.00'}
                            </p>
                        </div>

                        <div className="summary-card count-card">
                            <h3>Count</h3>
                            <p className="summary-amount">{expenses.length}</p>
                        </div>
                    </div>
                </section>

                {/* Expenses List Section */}
                <section className="expenses-section">
                    <h2>Expenses {filter !== 'All' && `(R{filter})`}</h2>

                    {loading ? (
                        <div className="loading">Loading expenses...</div>
                    ) : filteredAndSortedExpenses.length === 0 ? (
                        <div className="no-expenses">
                            {filter === 'All' ? 'No expenses yet. Add your first expense!' : 'No expenses in this category.'}
                        </div>
                    ) : (
                        <div className="expenses-list">
                            {filteredAndSortedExpenses.map(expense => (
                                <div key={expense.id} className="expense-item">
                                    <div className="expense-info">
                                        <div className="expense-title">{expense.title}</div>
                                        <div className="expense-category">{expense.category}</div>
                                        <div className="expense-date">
                                            {new Date(expense.date).toLocaleDateString()}
                                        </div>
                                    </div>
                                    <div className="expense-actions">
                                        <div className="expense-amount">R{expense.amount.toFixed(2)}</div>
                                        <button
                                            onClick={() => handleDeleteExpense(expense.id)}
                                            className="delete-btn"
                                            aria-label="Delete expense"
                                        >
                                            ×
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Category Breakdown */}
                <section className="categories-section">
                    <h2>Category Breakdown</h2>
                    <div className="categories-list">
                        {Object.entries(expensesByCategory).map(([category, total]) => (
                            <div key={category} className="category-item">
                                <div className="category-header">
                                    <span className="category-name">{category}</span>
                                    <span className="category-total">R{total.toFixed(2)}</span>
                                </div>
                                <div className="category-bar">
                                    <div
                                        className="category-fill"
                                        style={{
                                            width: `R{(total / totalExpenses) * 100}%`,
                                            backgroundColor: getCategoryColor(category)
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
};

// Helper function for category colors
const getCategoryColor = (category) => {
    const colors = {
        Food: '#4CAF50',
        Transport: '#2196F3',
        Entertainment: '#9C27B0',
        Utilities: '#FF9800',
        Healthcare: '#F44336',
        Shopping: '#E91E63',
        Other: '#607D8B'
    };
    return colors[category] || '#607D8B';
};

export default ExpenseTracker;