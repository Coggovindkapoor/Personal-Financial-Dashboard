// Personal Financial Dashboard - JavaScript
class FinancialDashboard {
    constructor() {
        this.transactions = JSON.parse(localStorage.getItem('transactions')) || [];
        this.categories = {
            income: [
                'Salary', 'Freelance', 'Business', 'Investment Returns', 'Rental Income',
                'Government Benefits', 'Pension', 'Part-time Work', 'Bonus', 'Other Income'
            ],
            expense: [
                'Food & Groceries', 'Rent/EMI', 'Utilities', 'Transportation', 'Healthcare',
                'Education', 'Entertainment', 'Shopping', 'Insurance', 'Mobile/Internet',
                'Fuel', 'Household Items', 'Gym/Fitness', 'Travel', 'Dining Out',
                'Clothing', 'Personal Care', 'Gifts/Donations', 'Maintenance', 'Other Expenses'
            ],
            saving: [
                'Fixed Deposit', 'Recurring Deposit', 'PPF (Public Provident Fund)', 'ELSS Mutual Funds',
                'NSC (National Savings Certificate)', 'SCSS (Senior Citizen Savings Scheme)', 'Sukanya Samriddhi Yojana',
                'NPS (National Pension System)', 'Bank Savings Account', 'Post Office Savings',
                'Gold Investment', 'SIP - Mutual Funds', 'Stock Market Investment', 'Real Estate Investment',
                'Insurance Premium (ULIP)', 'Emergency Fund', 'EPF Contribution', 'KVP (Kisan Vikas Patra)',
                'Tax Saving Bonds', 'Other Savings'
            ]
        };
        this.charts = {};
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.populateCategories();
        this.updateDashboard();
        this.renderCharts();
        this.populateFilters();
        
        // Set default date to today
        document.getElementById('transactionDate').value = new Date().toISOString().split('T')[0];
        document.getElementById('monthFilter').value = new Date().toISOString().slice(0, 7);
    }

    setupEventListeners() {
        // Tab navigation
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.showTab(e.target.dataset.tab);
            });
        });

        // Form submissions
        document.getElementById('transactionForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTransaction();
        });

        document.getElementById('editTransactionForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateTransaction();
        });

        // Modal close on outside click
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    populateCategories() {
        const incomeSelect = document.getElementById('transactionCategory');
        const expenseSelect = document.getElementById('editTransactionCategory');
        
        // Clear existing options
        incomeSelect.innerHTML = '<option value="">Select Category</option>';
        expenseSelect.innerHTML = '';
    }

    updateCategoryOptions() {
        const type = document.getElementById('transactionType').value;
        const categorySelect = document.getElementById('transactionCategory');
        
        categorySelect.innerHTML = '<option value="">Select Category</option>';
        
        if (type && this.categories[type]) {
            this.categories[type].forEach(category => {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category;
                categorySelect.appendChild(option);
            });
        }
    }

    updateEditCategoryOptions() {
        const type = document.getElementById('editTransactionType').value;
        const categorySelect = document.getElementById('editTransactionCategory');
        
        categorySelect.innerHTML = '';
        
        if (type && this.categories[type]) {
            this.categories[type].forEach(category => {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category;
                categorySelect.appendChild(option);
            });
        }
    }

    addTransaction() {
        const formData = {
            id: Date.now(),
            type: document.getElementById('transactionType').value,
            category: document.getElementById('transactionCategory').value,
            amount: parseFloat(document.getElementById('transactionAmount').value),
            description: document.getElementById('transactionDescription').value,
            date: document.getElementById('transactionDate').value
        };

        this.transactions.push(formData);
        this.saveTransactions();
        this.updateDashboard();
        this.renderCharts();
        this.closeModal('addTransactionModal');
        this.resetForm('transactionForm');
        this.showMessage('Transaction added successfully!', 'success');
    }

    editTransaction(id) {
        const transaction = this.transactions.find(t => t.id === id);
        if (!transaction) return;

        document.getElementById('editTransactionId').value = transaction.id;
        document.getElementById('editTransactionType').value = transaction.type;
        this.updateEditCategoryOptions();
        document.getElementById('editTransactionCategory').value = transaction.category;
        document.getElementById('editTransactionAmount').value = transaction.amount;
        document.getElementById('editTransactionDescription').value = transaction.description;
        document.getElementById('editTransactionDate').value = transaction.date;

        this.openModal('editTransactionModal');
    }

    updateTransaction() {
        const id = parseInt(document.getElementById('editTransactionId').value);
        const index = this.transactions.findIndex(t => t.id === id);
        
        if (index !== -1) {
            this.transactions[index] = {
                id: id,
                type: document.getElementById('editTransactionType').value,
                category: document.getElementById('editTransactionCategory').value,
                amount: parseFloat(document.getElementById('editTransactionAmount').value),
                description: document.getElementById('editTransactionDescription').value,
                date: document.getElementById('editTransactionDate').value
            };

            this.saveTransactions();
            this.updateDashboard();
            this.renderCharts();
            this.closeModal('editTransactionModal');
            this.showMessage('Transaction updated successfully!', 'success');
        }
    }

    deleteTransaction() {
        const id = parseInt(document.getElementById('editTransactionId').value);
        const index = this.transactions.findIndex(t => t.id === id);
        
        if (index !== -1) {
            this.transactions.splice(index, 1);
            this.saveTransactions();
            this.updateDashboard();
            this.renderCharts();
            this.closeModal('editTransactionModal');
            this.showMessage('Transaction deleted successfully!', 'success');
        }
    }

    saveTransactions() {
        localStorage.setItem('transactions', JSON.stringify(this.transactions));
    }

    getCurrentMonthTransactions() {
        const currentMonth = new Date().toISOString().slice(0, 7);
        return this.transactions.filter(t => t.date.startsWith(currentMonth));
    }

    calculateTotals() {
        const currentTransactions = this.getCurrentMonthTransactions();
        
        const totals = {
            income: 0,
            expenses: 0,
            savings: 0,
            balance: 0
        };

        currentTransactions.forEach(transaction => {
            if (transaction.type === 'income') {
                totals.income += transaction.amount;
            } else if (transaction.type === 'expense') {
                totals.expenses += transaction.amount;
            } else if (transaction.type === 'saving') {
                totals.savings += transaction.amount;
            }
        });

        // Net savings is income minus expenses minus amount put into savings
        const netSavings = totals.income - totals.expenses - totals.savings;
        
        // Calculate total balance from all transactions
        this.transactions.forEach(transaction => {
            if (transaction.type === 'income') {
                totals.balance += transaction.amount;
            } else if (transaction.type === 'expense') {
                totals.balance -= transaction.amount;
            }
            // Savings don't reduce balance as they're still your money, just in different form
        });

        return totals;
    }

    updateDashboard() {
        const totals = this.calculateTotals();
        
        document.getElementById('totalIncome').textContent = this.formatCurrency(totals.income);
        document.getElementById('totalExpenses').textContent = this.formatCurrency(totals.expenses);
        document.getElementById('totalSavings').textContent = this.formatCurrency(totals.savings);
        document.getElementById('currentBalance').textContent = this.formatCurrency(totals.balance);

        this.renderRecentTransactions();
        this.renderAllTransactions();
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }

    renderRecentTransactions() {
        const recentTransactions = [...this.transactions]
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 5);

        const container = document.getElementById('recentTransactionsList');
        container.innerHTML = '';

        if (recentTransactions.length === 0) {
            container.innerHTML = '<p class="no-data">No transactions yet. Add your first transaction!</p>';
            return;
        }

        recentTransactions.forEach(transaction => {
            const element = this.createTransactionElement(transaction);
            container.appendChild(element);
        });
    }

    renderAllTransactions() {
        const container = document.getElementById('transactionsList');
        const filteredTransactions = this.getFilteredTransactions();
        
        container.innerHTML = '';

        if (filteredTransactions.length === 0) {
            container.innerHTML = '<p class="no-data">No transactions found matching the filters.</p>';
            return;
        }

        filteredTransactions
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .forEach(transaction => {
                const element = this.createTransactionElement(transaction);
                container.appendChild(element);
            });
    }

    createTransactionElement(transaction) {
        const div = document.createElement('div');
        div.className = 'transaction-item';
        div.onclick = () => this.editTransaction(transaction.id);

        let icon, amountClass, sign;
        if (transaction.type === 'income') {
            icon = 'fas fa-arrow-up';
            amountClass = 'income';
            sign = '+';
        } else if (transaction.type === 'expense') {
            icon = 'fas fa-arrow-down';
            amountClass = 'expense';
            sign = '-';
        } else if (transaction.type === 'saving') {
            icon = 'fas fa-piggy-bank';
            amountClass = 'saving';
            sign = '+';
        }

        div.innerHTML = `
            <div class="transaction-info">
                <div class="transaction-icon ${transaction.type}">
                    <i class="${icon}"></i>
                </div>
                <div class="transaction-details">
                    <h4>${transaction.description}</h4>
                    <p>${transaction.category}</p>
                </div>
            </div>
            <div class="transaction-amount">
                <div class="amount ${amountClass}">${sign}${this.formatCurrency(transaction.amount)}</div>
                <div class="date">${this.formatDate(transaction.date)}</div>
            </div>
        `;

        return div;
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    }

    getFilteredTransactions() {
        const typeFilter = document.getElementById('typeFilter').value;
        const categoryFilter = document.getElementById('categoryFilter').value;
        const monthFilter = document.getElementById('monthFilter').value;

        return this.transactions.filter(transaction => {
            if (typeFilter !== 'all' && transaction.type !== typeFilter) return false;
            if (categoryFilter !== 'all' && transaction.category !== categoryFilter) return false;
            if (monthFilter && !transaction.date.startsWith(monthFilter)) return false;
            return true;
        });
    }

    populateFilters() {
        const categoryFilter = document.getElementById('categoryFilter');
        const allCategories = [...this.categories.income, ...this.categories.expense, ...this.categories.saving];
        
        categoryFilter.innerHTML = '<option value="all">All Categories</option>';
        allCategories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            categoryFilter.appendChild(option);
        });
    }

    filterTransactions() {
        this.renderAllTransactions();
    }

    renderCharts() {
        this.renderIncomeExpenseChart();
        this.renderCategoryChart();
        this.renderMonthlyTrendChart();
        this.renderSavingsRateChart();
        this.renderExpenseBreakdown();
    }

    renderIncomeExpenseChart() {
        const ctx = document.getElementById('incomeExpenseChart').getContext('2d');
        
        if (this.charts.incomeExpense) {
            this.charts.incomeExpense.destroy();
        }

        const last6Months = this.getLast6MonthsData();

        this.charts.incomeExpense = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: last6Months.map(m => m.month),
                datasets: [{
                    label: 'Income',
                    data: last6Months.map(m => m.income),
                    backgroundColor: 'rgba(39, 174, 96, 0.8)',
                    borderColor: 'rgba(39, 174, 96, 1)',
                    borderWidth: 1
                }, {
                    label: 'Expenses',
                    data: last6Months.map(m => m.expenses),
                    backgroundColor: 'rgba(231, 76, 60, 0.8)',
                    borderColor: 'rgba(231, 76, 60, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '₹' + value.toLocaleString('en-IN');
                            }
                        }
                    }
                }
            }
        });
    }

    renderCategoryChart() {
        const ctx = document.getElementById('categoryChart').getContext('2d');
        
        if (this.charts.category) {
            this.charts.category.destroy();
        }

        const categoryData = this.getCategoryData();

        this.charts.category = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: categoryData.labels,
                datasets: [{
                    data: categoryData.values,
                    backgroundColor: [
                        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
                        '#9966FF', '#FF9F40', '#FF6384', '#C7B42C',
                        '#AAAAAA', '#FF8C00'
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return context.label + ': ₹' + context.parsed.toLocaleString('en-IN');
                            }
                        }
                    }
                }
            }
        });
    }

    renderMonthlyTrendChart() {
        const ctx = document.getElementById('monthlyTrendChart').getContext('2d');
        
        if (this.charts.monthlyTrend) {
            this.charts.monthlyTrend.destroy();
        }

        const monthlyData = this.getLast6MonthsData();

        this.charts.monthlyTrend = new Chart(ctx, {
            type: 'line',
            data: {
                labels: monthlyData.map(m => m.month),
                datasets: [{
                    label: 'Savings',
                    data: monthlyData.map(m => m.income - m.expenses),
                    borderColor: 'rgba(52, 152, 219, 1)',
                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '₹' + value.toLocaleString('en-IN');
                            }
                        }
                    }
                }
            }
        });
    }

    renderSavingsRateChart() {
        const ctx = document.getElementById('savingsRateChart').getContext('2d');
        
        if (this.charts.savingsRate) {
            this.charts.savingsRate.destroy();
        }

        const monthlyData = this.getLast6MonthsData();
        const savingsRates = monthlyData.map(m => {
            if (m.income === 0) return 0;
            return ((m.income - m.expenses) / m.income * 100);
        });

        this.charts.savingsRate = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: monthlyData.map(m => m.month),
                datasets: [{
                    label: 'Savings Rate (%)',
                    data: savingsRates,
                    backgroundColor: 'rgba(243, 156, 18, 0.8)',
                    borderColor: 'rgba(243, 156, 18, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                }
            }
        });
    }

    renderExpenseBreakdown() {
        const container = document.getElementById('expenseBreakdown');
        const categoryData = this.getCategoryData('expense');
        const total = categoryData.values.reduce((sum, val) => sum + val, 0);

        container.innerHTML = '';

        if (total === 0) {
            container.innerHTML = '<p class="no-data">No expense data available.</p>';
            return;
        }

        const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#FF6384', '#C7B42C', '#AAAAAA', '#FF8C00'];

        categoryData.labels.forEach((label, index) => {
            const amount = categoryData.values[index];
            const percentage = ((amount / total) * 100).toFixed(1);

            const row = document.createElement('div');
            row.className = 'breakdown-row';
            row.innerHTML = `
                <div class="breakdown-category">
                    <div class="category-color" style="background-color: ${colors[index % colors.length]}"></div>
                    <span>${label}</span>
                </div>
                <div>
                    <div class="breakdown-amount">${this.formatCurrency(amount)}</div>
                    <div class="breakdown-percentage">${percentage}%</div>
                </div>
            `;
            container.appendChild(row);
        });
    }

    getLast6MonthsData() {
        const months = [];
        const now = new Date();

        for (let i = 5; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthKey = date.toISOString().slice(0, 7);
            const monthName = date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });

            const monthTransactions = this.transactions.filter(t => t.date.startsWith(monthKey));
            
            const income = monthTransactions
                .filter(t => t.type === 'income')
                .reduce((sum, t) => sum + t.amount, 0);
                
            const expenses = monthTransactions
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + t.amount, 0);

            months.push({
                month: monthName,
                income,
                expenses
            });
        }

        return months;
    }

    getCategoryData(type = 'expense') {
        const currentTransactions = this.getCurrentMonthTransactions();
        const filteredTransactions = currentTransactions.filter(t => t.type === type);
        
        const categoryTotals = {};
        
        filteredTransactions.forEach(transaction => {
            if (categoryTotals[transaction.category]) {
                categoryTotals[transaction.category] += transaction.amount;
            } else {
                categoryTotals[transaction.category] = transaction.amount;
            }
        });

        const sortedEntries = Object.entries(categoryTotals)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10); // Top 10 categories

        return {
            labels: sortedEntries.map(entry => entry[0]),
            values: sortedEntries.map(entry => entry[1])
        };
    }

    generateForecast() {
        const forecastData = this.calculateForecast();
        this.renderForecastChart(forecastData);
        this.renderForecastSummary(forecastData);
    }

    calculateForecast() {
        const last6MonthsData = this.getLast6MonthsData();
        
        // Calculate averages
        const avgIncome = last6MonthsData.reduce((sum, m) => sum + m.income, 0) / last6MonthsData.length;
        const avgExpenses = last6MonthsData.reduce((sum, m) => sum + m.expenses, 0) / last6MonthsData.length;
        
        // Calculate trends (simple linear trend)
        const incomeValues = last6MonthsData.map(m => m.income);
        const expenseValues = last6MonthsData.map(m => m.expenses);
        
        const incomeTrend = this.calculateTrend(incomeValues);
        const expenseTrend = this.calculateTrend(expenseValues);

        const forecast = [];
        const now = new Date();

        for (let i = 1; i <= 5; i++) {
            const date = new Date(now.getFullYear(), now.getMonth() + i, 1);
            const monthName = date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
            
            const forecastIncome = Math.max(0, avgIncome + (incomeTrend * i));
            const forecastExpenses = Math.max(0, avgExpenses + (expenseTrend * i));
            
            forecast.push({
                month: monthName,
                income: forecastIncome,
                expenses: forecastExpenses,
                savings: forecastIncome - forecastExpenses
            });
        }

        return forecast;
    }

    calculateTrend(values) {
        if (values.length < 2) return 0;
        
        const n = values.length;
        const sumX = n * (n - 1) / 2;
        const sumY = values.reduce((sum, val) => sum + val, 0);
        const sumXY = values.reduce((sum, val, index) => sum + (index * val), 0);
        const sumXX = n * (n - 1) * (2 * n - 1) / 6;
        
        return (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    }

    renderForecastChart(forecastData) {
        const ctx = document.getElementById('forecastChart').getContext('2d');
        
        if (this.charts.forecast) {
            this.charts.forecast.destroy();
        }

        this.charts.forecast = new Chart(ctx, {
            type: 'line',
            data: {
                labels: forecastData.map(f => f.month),
                datasets: [{
                    label: 'Projected Income',
                    data: forecastData.map(f => f.income),
                    borderColor: 'rgba(39, 174, 96, 1)',
                    backgroundColor: 'rgba(39, 174, 96, 0.1)',
                    tension: 0.4,
                    borderDash: [5, 5]
                }, {
                    label: 'Projected Expenses',
                    data: forecastData.map(f => f.expenses),
                    borderColor: 'rgba(231, 76, 60, 1)',
                    backgroundColor: 'rgba(231, 76, 60, 0.1)',
                    tension: 0.4,
                    borderDash: [5, 5]
                }, {
                    label: 'Projected Savings',
                    data: forecastData.map(f => f.savings),
                    borderColor: 'rgba(52, 152, 219, 1)',
                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    title: {
                        display: true,
                        text: 'Based on last 6 months trend'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '₹' + value.toLocaleString('en-IN');
                            }
                        }
                    }
                }
            }
        });
    }

    renderForecastSummary(forecastData) {
        const container = document.getElementById('forecastSummary');
        
        container.innerHTML = '<h4>5-Month Projection Summary</h4>';
        
        forecastData.forEach(month => {
            const item = document.createElement('div');
            item.className = 'forecast-item';
            item.innerHTML = `
                <div class="forecast-month">${month.month}</div>
                <div class="forecast-value">${this.formatCurrency(month.savings)}</div>
            `;
            container.appendChild(item);
        });

        const totalSavings = forecastData.reduce((sum, m) => sum + m.savings, 0);
        const avgSavings = totalSavings / forecastData.length;

        const summary = document.createElement('div');
        summary.innerHTML = `
            <hr style="margin: 20px 0;">
            <div class="forecast-item">
                <div class="forecast-month"><strong>Total Projected Savings</strong></div>
                <div class="forecast-value"><strong>${this.formatCurrency(totalSavings)}</strong></div>
            </div>
            <div class="forecast-item">
                <div class="forecast-month"><strong>Average Monthly Savings</strong></div>
                <div class="forecast-value"><strong>${this.formatCurrency(avgSavings)}</strong></div>
            </div>
        `;
        container.appendChild(summary);
    }

    showTab(tabName) {
        // Remove active class from all tabs and panes
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));

        // Add active class to selected tab and pane
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(tabName).classList.add('active');

        // Trigger specific actions for certain tabs
        if (tabName === 'transactions') {
            this.renderAllTransactions();
        } else if (tabName === 'reports') {
            this.renderCharts();
        }
    }

    openModal(modalId) {
        document.getElementById(modalId).style.display = 'block';
    }

    closeModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }

    resetForm(formId) {
        document.getElementById(formId).reset();
        document.getElementById('transactionDate').value = new Date().toISOString().split('T')[0];
    }

    showMessage(message, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.textContent = message;
        
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }

    exportData() {
        const data = {
            transactions: this.transactions,
            exportDate: new Date().toISOString(),
            totalTransactions: this.transactions.length
        };

        const jsonString = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `financial_data_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showMessage('Data exported successfully!', 'success');
    }
}

// Global functions for HTML event handlers
function openModal(modalId) {
    dashboard.openModal(modalId);
}

function closeModal(modalId) {
    dashboard.closeModal(modalId);
}

function updateCategoryOptions() {
    dashboard.updateCategoryOptions();
}

function updateEditCategoryOptions() {
    dashboard.updateEditCategoryOptions();
}

function filterTransactions() {
    dashboard.filterTransactions();
}

function generateForecast() {
    dashboard.generateForecast();
}

function showTab(tabName) {
    dashboard.showTab(tabName);
}

function deleteTransaction() {
    dashboard.deleteTransaction();
}

function exportData() {
    dashboard.exportData();
}

// Initialize the dashboard when the page loads
let dashboard;
document.addEventListener('DOMContentLoaded', () => {
    dashboard = new FinancialDashboard();
    
    // Add some sample data if no transactions exist
    if (dashboard.transactions.length === 0) {
        dashboard.addSampleData();
    }
});

// Add sample data method to the class
FinancialDashboard.prototype.addSampleData = function() {
    const sampleTransactions = [
        {
            id: 1,
            type: 'income',
            category: 'Salary',
            amount: 75000,
            description: 'Monthly Salary',
            date: new Date().toISOString().split('T')[0]
        },
        {
            id: 2,
            type: 'expense',
            category: 'Rent/EMI',
            amount: 25000,
            description: 'House Rent',
            date: new Date().toISOString().split('T')[0]
        },
        {
            id: 3,
            type: 'expense',
            category: 'Food & Groceries',
            amount: 8000,
            description: 'Monthly Groceries',
            date: new Date().toISOString().split('T')[0]
        },
        {
            id: 4,
            type: 'expense',
            category: 'Utilities',
            amount: 3500,
            description: 'Electricity Bill',
            date: new Date().toISOString().split('T')[0]
        },
        {
            id: 5,
            type: 'income',
            category: 'Freelance',
            amount: 15000,
            description: 'Freelance Project',
            date: new Date(Date.now() - 86400000).toISOString().split('T')[0]
        },
        {
            id: 6,
            type: 'saving',
            category: 'Fixed Deposit',
            amount: 10000,
            description: 'Monthly FD Investment',
            date: new Date().toISOString().split('T')[0]
        },
        {
            id: 7,
            type: 'saving',
            category: 'SIP - Mutual Funds',
            amount: 5000,
            description: 'Monthly SIP Investment',
            date: new Date().toISOString().split('T')[0]
        }
    ];

    this.transactions = sampleTransactions;
    this.saveTransactions();
    this.updateDashboard();
    this.renderCharts();
}; 