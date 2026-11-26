// Инициализация данных пользователя
let userData = {
    firstName: "Алексей",
    lastName: "Иванов",
    email: "alexey.ivanov@example.com",
    phone: "+7 (900) 123-45-67",
    balance: 125430.50,
    currency: "RUB",
    transactions: [
        { id: 1, type: "deposit", amount: 15000, date: "2024-01-15", description: "Пополнение с карты" },
        { id: 2, type: "withdraw", amount: 3500, date: "2024-01-14", description: "Оплата связи" },
        { id: 3, type: "deposit", amount: 25000, date: "2024-01-10", description: "Перевод с зарплатной карты" },
        { id: 4, type: "withdraw", amount: 1250, date: "2024-01-08", description: "Кафе «Уют»" }
    ]
};

// Курсы валют (примерные)
const exchangeRates = {
    RUB: 1,
    USD: 0.011,
    EUR: 0.010
};

// DOM элементы
const firstNameText = document.getElementById('firstNameText');
const lastNameText = document.getElementById('lastNameText');
const emailText = document.getElementById('emailText');
const phoneText = document.getElementById('phoneText');
const balanceAmount = document.getElementById('balanceAmount');
const currencySelect = document.getElementById('currencySelect');
const transactionsList = document.getElementById('transactionsList');

// Функция обновления отображения баланса
function updateBalanceDisplay() {
    const currency = userData.currency;
    let convertedBalance = userData.balance;

    if (currency === 'USD') {
        convertedBalance = userData.balance * exchangeRates.USD;
    } else if (currency === 'EUR') {
        convertedBalance = userData.balance * exchangeRates.EUR;
    }

    const formattedBalance = convertedBalance.toLocaleString('ru-RU', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

    const currencySymbol = currency === 'RUB' ? '₽' : (currency === 'USD' ? '$' : '€');
    balanceAmount.textContent = `${formattedBalance} ${currencySymbol}`;
}

// Функция обновления истории транзакций
function updateTransactionsDisplay() {
    if (!transactionsList) return;

    transactionsList.innerHTML = '';

    userData.transactions.slice().reverse().forEach(trans => {
        const transactionDiv = document.createElement('div');
        transactionDiv.className = 'transaction-item';

        const isDeposit = trans.type === 'deposit';
        const icon = isDeposit ? 'fa-arrow-down' : 'fa-arrow-up';
        const iconBg = isDeposit ? '#e8f5e9' : '#ffebee';
        const iconColor = isDeposit ? '#2e7d32' : '#c62828';

        const amountClass = isDeposit ? 'amount-positive' : 'amount-negative';
        const amountSign = isDeposit ? '+' : '-';

        // Форматирование суммы в текущей валюте
        let displayAmount = trans.amount;
        if (userData.currency === 'USD') {
            displayAmount = trans.amount * exchangeRates.USD;
        } else if (userData.currency === 'EUR') {
            displayAmount = trans.amount * exchangeRates.EUR;
        }

        const currencySymbol = userData.currency === 'RUB' ? '₽' : (userData.currency === 'USD' ? '$' : '€');

        transactionDiv.innerHTML = `
            <div class="transaction-info">
                <div class="transaction-icon" style="background: ${iconBg}; color: ${iconColor};">
                    <i class="fas ${icon}"></i>
                </div>
                <div class="transaction-details">
                    <h4>${trans.description}</h4>
                    <p>${trans.date}</p>
                </div>
            </div>
            <div class="transaction-amount ${amountClass}">
                ${amountSign} ${displayAmount.toLocaleString('ru-RU')} ${currencySymbol}
            </div>
        `;

        transactionsList.appendChild(transactionDiv);
    });

    if (userData.transactions.length === 0) {
        transactionsList.innerHTML = '<div style="text-align: center; padding: 30px; color: #9f7e5c;">Нет операций</div>';
    }
}

// Функция обновления всех данных на странице
function updateUI() {
    firstNameText.textContent = userData.firstName;
    lastNameText.textContent = userData.lastName;
    emailText.textContent = userData.email;
    phoneText.textContent = userData.phone;
    updateBalanceDisplay();
    updateTransactionsDisplay();
}

// Функция добавления транзакции
function addTransaction(type, amount, description) {
    const newTransaction = {
        id: Date.now(),
        type: type,
        amount: amount,
        date: new Date().toISOString().slice(0, 10),
        description: description
    };
    userData.transactions.push(newTransaction);
    updateTransactionsDisplay();
}

// Модальное окно редактирования
let currentEditField = null;
const editModal = document.getElementById('editModal');
const modalInput = document.getElementById('modalInput');
const modalTitle = document.getElementById('modalTitle');

function openEditModal(field, currentValue, label) {
    currentEditField = field;
    modalTitle.textContent = `Редактировать ${label}`;
    modalInput.value = currentValue;
    editModal.style.display = 'flex';
}

function closeEditModal() {
    editModal.style.display = 'none';
    currentEditField = null;
}

function saveEdit() {
    if (!currentEditField) return;
    const newValue = modalInput.value.trim();
    if (!newValue) return;

    switch(currentEditField) {
        case 'firstName':
            userData.firstName = newValue;
            break;
        case 'lastName':
            userData.lastName = newValue;
            break;
        case 'email':
            if (!newValue.includes('@')) {
                alert('Введите корректный email');
                return;
            }
            userData.email = newValue;
            break;
        case 'phone':
            userData.phone = newValue;
            break;
    }
    updateUI();
    closeEditModal();
}

// Обработчики для кнопок редактирования
document.querySelectorAll('.edit-icon').forEach(icon => {
    icon.addEventListener('click', (e) => {
        const field = icon.getAttribute('data-field');
        let currentValue = '';
        let label = '';

        switch(field) {
            case 'firstName':
                currentValue = userData.firstName;
                label = 'имени';
                break;
            case 'lastName':
                currentValue = userData.lastName;
                label = 'фамилии';
                break;
            case 'email':
                currentValue = userData.email;
                label = 'почты';
                break;
            case 'phone':
                currentValue = userData.phone;
                label = 'телефона';
                break;
        }
        openEditModal(field, currentValue, label);
    });
});

// Модальное окно для пополнения/снятия
let currentAmountAction = null;
const amountModal = document.getElementById('amountModal');
const amountInput = document.getElementById('amountInput');
const amountModalTitle = document.getElementById('amountModalTitle');

function openAmountModal(action) {
    currentAmountAction = action;
    amountModalTitle.textContent = action === 'deposit' ? 'Пополнение баланса' : 'Снятие средств';
    amountInput.value = '';
    amountModal.style.display = 'flex';
}

function closeAmountModal() {
    amountModal.style.display = 'none';
    currentAmountAction = null;
}

function processAmountAction() {
    const amount = parseFloat(amountInput.value);
    if (isNaN(amount) || amount <= 0) {
        alert('Введите корректную сумму');
        return;
    }

    if (currentAmountAction === 'deposit') {
        userData.balance += amount;
        addTransaction('deposit', amount, `Пополнение на сумму ${amount} ₽`);
        showToast(`Счёт пополнен на ${amount.toLocaleString('ru-RU')} ₽`);
    } else if (currentAmountAction === 'withdraw') {
        if (amount > userData.balance) {
            alert('Недостаточно средств на счете');
            return;
        }
        userData.balance -= amount;
        addTransaction('withdraw', amount, `Снятие ${amount.toLocaleString('ru-RU')} ₽`);
        showToast(`Снято ${amount.toLocaleString('ru-RU')} ₽`);
    }

    updateUI();
    closeAmountModal();
}

// Всплывающее уведомление
function showToast(message) {
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        left: 50%;
        transform: translateX(-50%);
        background: #6a3c1c;
        color: white;
        padding: 12px 28px;
        border-radius: 40px;
        font-size: 14px;
        font-weight: 500;
        z-index: 2000;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        animation: fadeInOut 2.5s ease;
    `;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.remove();
    }, 2500);
}

// Обработчики кнопок
document.getElementById('depositBtn')?.addEventListener('click', () => openAmountModal('deposit'));
document.getElementById('withdrawBtn')?.addEventListener('click', () => openAmountModal('withdraw'));
document.getElementById('logoutBtn')?.addEventListener('click', () => {
    showToast('Выход из системы...');
    setTimeout(() => {
        alert('Демо-режим: переход на страницу входа');
    }, 500);
});

// Обработчики модальных окон
document.getElementById('modalSaveBtn')?.addEventListener('click', saveEdit);
document.getElementById('modalCancelBtn')?.addEventListener('click', closeEditModal);
document.getElementById('amountModalSaveBtn')?.addEventListener('click', processAmountAction);
document.getElementById('amountModalCancelBtn')?.addEventListener('click', closeAmountModal);

// Закрытие модального окна по клику вне области
window.addEventListener('click', (e) => {
    if (e.target === editModal) closeEditModal();
    if (e.target === amountModal) closeAmountModal();
});

// Обработчик смены валюты
currencySelect.addEventListener('change', (e) => {
    userData.currency = e.target.value;
    updateBalanceDisplay();
    updateTransactionsDisplay();
});

// Анимация для тоста
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInOut {
        0% { opacity: 0; transform: translateX(-50%) translateY(20px); }
        15% { opacity: 1; transform: translateX(-50%) translateY(0); }
        85% { opacity: 1; transform: translateX(-50%) translateY(0); }
        100% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
    }
`;
document.head.appendChild(style);

// Инициализация
updateUI();

// Для демонстрации: начальный тост
setTimeout(() => {
    showToast('Добро пожаловать в личный кабинет!');
}, 500);