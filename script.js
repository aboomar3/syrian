// تخزين المعاملات في localStorage
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

// عناصر DOM
const balance = document.getElementById('total-balance');
const incomeDisplay = document.getElementById('total-income');
const expenseDisplay = document.getElementById('total-expense');
const transactionList = document.getElementById('transaction-list');
const form = document.getElementById('transaction-form');
const description = document.getElementById('description');
const amount = document.getElementById('amount');
const category = document.getElementById('category');
const date = document.getElementById('date');
const filterCategory = document.getElementById('filter-category');
const emptyState = document.getElementById('empty-state');

// تعيين تاريخ اليوم كتاريخ افتراضي
date.valueAsDate = new Date();

// توليد ID فريد للمعاملة
function generateID() {
    return Math.floor(Math.random() * 1000000000);
}

// إضافة معاملة جديدة
function addTransaction(e) {
    e.preventDefault();
    
    const transaction = {
        id: generateID(),
        description: description.value,
        amount: parseFloat(amount.value),
        category: category.value,
        date: date.value
    };
    
    transactions.push(transaction);
    updateLocalStorage();
    updateUI();
    form.reset();
    date.valueAsDate = new Date();
    description.focus();
}

// حذف معاملة
function deleteTransaction(id) {
    transactions = transactions.filter(transaction => transaction.id !== id);
    updateLocalStorage();
    updateUI();
}

// تحديث الواجهة
function updateUI() {
    // حساب الإحصائيات
    const amounts = transactions.map(transaction => {
        return transaction.category === 'salary' ? transaction.amount : -transaction.amount;
    });
    
    const total = amounts.reduce((acc, item) => acc + item, 0).toFixed(2);
    const income = transactions
        .filter(item => item.category === 'salary')
        .reduce((acc, item) => acc + item.amount, 0)
        .toFixed(2);
    const expense = transactions
        .filter(item => item.category !== 'salary')
        .reduce((acc, item) => acc + item.amount, 0)
        .toFixed(2);
    
    // تحديث العرض
    balance.textContent = `${total} ₴`;
    incomeDisplay.textContent = `+${income} ₴`;
    expenseDisplay.textContent = `-${expense} ₴`;
    
    // تصفية وعرض المعاملات
    const selectedCategory = filterCategory.value;
    const filteredTransactions = selectedCategory === 'all' 
        ? transactions 
        : transactions.filter(item => item.category === selectedCategory);
    
    displayTransactions(filteredTransactions);
    
    // إظهار أو إخفاء رسالة القائمة الفارغة
    emptyState.style.display = filteredTransactions.length === 0 ? 'block' : 'none';
}

// عرض المعاملات
function displayTransactions(transactionsToShow) {
    transactionList.innerHTML = '';
    
    transactionsToShow
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .forEach(transaction => {
            const li = document.createElement('li');
            li.className = 'transaction-item';
            
            const categoryEmojis = {
                food: '🍔',
                transport: '🚗',
                utilities: '💡',
                entertainment: '🎮',
                health: '🏥',
                salary: '💼',
                other: '📦'
            };
            
            const isIncome = transaction.category === 'salary';
            const sign = isIncome ? '+' : '-';
            const amountClass = isIncome ? 'plus' : 'minus';
            
            li.innerHTML = `
                <div class="transaction-info">
                    <span class="transaction-description">
                        ${categoryEmojis[transaction.category]} ${transaction.description}
                    </span>
                    <span class="transaction-category">${transaction.category}</span>
                    <span class="transaction-date">${formatDate(transaction.date)}</span>
                </div>
                <div style="display: flex; align-items: center;">
                    <span class="transaction-amount ${amountClass}">
                        ${sign}${Math.abs(transaction.amount).toFixed(2)} ₴
                    </span>
                    <button class="delete-btn" onclick="deleteTransaction(${transaction.id})">
                        حذف
                    </button>
                </div>
            `;
            
            transactionList.appendChild(li);
        });
}

// تنسيق التاريخ
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('ar-SA', options);
}

// تحديث localStorage
function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// تصدير التقرير كملف CSV
function exportToCSV() {
    if (transactions.length === 0) {
        alert('لا توجد معاملات للتصدير');
        return;
    }
    
    let csv = 'التاريخ,الوصف,الفئة,المبلغ\n';
    transactions.forEach(transaction => {
        csv += `${transaction.date},${transaction.description},${transaction.category},${transaction.amount}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `تقرير_النفقات_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// مستمعي الأحداث
form.addEventListener('submit', addTransaction);
filterCategory.addEventListener('change', updateUI);
document.getElementById('export-btn').addEventListener('click', exportToCSV);

// التهيئة الأولية
updateUI();