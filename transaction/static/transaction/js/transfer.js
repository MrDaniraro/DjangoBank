// ==================== DOM ЭЛЕМЕНТЫ ====================
const transferForm = document.getElementById('transferForm');
const recipientName = document.getElementById('recipientName');
const recipientPhone = document.getElementById('recipientPhone');
const transferAmount = document.getElementById('transferAmount');
const transferCurrency = document.getElementById('transferCurrency');
const feeDisplay = document.getElementById('feeDisplay');
const toast = document.getElementById('toastMsg');

// ==================== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ====================
function showToast(message, isError = false) {
    toast.style.display = 'block';
    toast.textContent = message;
    toast.style.background = isError ? '#f6e6db' : '#efe2d2';
    toast.style.borderLeftColor = isError ? '#ba6b3a' : '#aa7a44';
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
        toast.style.display = 'none';
    }, 3500);
}

function validatePhone(phone) {
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 12;
}

function formatPhone(input) {
    let v = input.replace(/\D/g, '');
    if (!v.length) return '';
    if (v.length <= 3) return `+7 (${v}`;
    if (v.length <= 6) return `+7 (${v.slice(0,3)}) ${v.slice(3)}`;
    if (v.length <= 8) return `+7 (${v.slice(0,3)}) ${v.slice(3,6)}-${v.slice(6)}`;
    return `+7 (${v.slice(0,3)}) ${v.slice(3,6)}-${v.slice(6,8)}-${v.slice(8,10)}`;
}

function calculateFee(amount, currency) {
    // Комиссия: 1.5% от суммы, но не менее 30 руб
    const baseFee = amount * 0.015;
    const minFee = 30;
    const fee = Math.max(baseFee, minFee);

    const symbol = currency === 'RUB' ? '₽' : currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₿';
    return { fee, symbol };
}

// ==================== МАСКА ТЕЛЕФОНА ====================
recipientPhone.addEventListener('input', function(e) {
    const raw = this.value.replace(/\D/g, '');
    if (raw.length === 0) {
        this.value = '';
        return;
    }
    // Если номер начинается с 8 или 9, заменяем на +7
    let formatted = formatPhone(raw);
    this.value = formatted;
});

// ==================== РАСЧЁТ КОМИССИИ В РЕАЛЬНОМ ВРЕМЕНИ ====================
function updateFee() {
    const amount = parseFloat(transferAmount.value);
    const currency = transferCurrency.value;

    if (!amount || amount <= 0) {
        feeDisplay.textContent = `0.00 ${currency === 'RUB' ? '₽' : currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₿'}`;
        return;
    }

    const { fee, symbol } = calculateFee(amount, currency);
    feeDisplay.textContent = `${fee.toFixed(2)} ${symbol}`;
}

transferAmount.addEventListener('input', updateFee);
transferCurrency.addEventListener('change', updateFee);

// ==================== ОБРАБОТКА ОТПРАВКИ ====================
transferForm.addEventListener('submit', function(e) {
    e.preventDefault();

    // Валидация
    const name = recipientName.value.trim();
    const phoneRaw = recipientPhone.value.trim();
    const amount = parseFloat(transferAmount.value);

    if (!name) {
        showToast('❌ Введите имя и фамилию получателя', true);
        recipientName.focus();
        return;
    }

    if (name.split(' ').length < 2) {
        showToast('❌ Укажите полное имя (Имя и Фамилию)', true);
        recipientName.focus();
        return;
    }

    if (!phoneRaw) {
        showToast('❌ Введите номер телефона получателя', true);
        recipientPhone.focus();
        return;
    }

    const phoneDigits = phoneRaw.replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 12) {
        showToast('❌ Неверный формат номера. Пример: +7 900 123-45-67', true);
        recipientPhone.focus();
        return;
    }

    if (!amount || amount <= 0) {
        showToast('❌ Введите сумму перевода (больше 0)', true);
        transferAmount.focus();
        return;
    }

    if (amount > 1000000) {
        showToast('⚠️ Сумма превышает лимит (1 000 000 ₽)', true);
        transferAmount.focus();
        return;
    }

    // Расчёт комиссии
    const currency = transferCurrency.value;
    const { fee, symbol } = calculateFee(amount, currency);
    const total = amount + fee;

    // Имитация отправки
    showToast(`⏳ Отправка перевода...`);

    setTimeout(() => {
        const currencySymbol = currency === 'RUB' ? '₽' : currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₿';
        const message =
            `✅ Перевод успешно отправлен!\n\n` +
            `📤 Получатель: ${name}\n` +
            `📱 Телефон: ${phoneRaw}\n` +
            `💰 Сумма: ${amount.toFixed(2)} ${currencySymbol}\n` +
            `📊 Комиссия: ${fee.toFixed(2)} ${currencySymbol}\n` +
            `💳 Итого: ${total.toFixed(2)} ${currencySymbol}\n\n` +
            `🆔 Номер транзакции: #${Math.floor(100000 + Math.random() * 900000)}`;

        alert(message);
        showToast('✅ Перевод отправлен успешно!');

        // Сброс формы (опционально)
        // transferForm.reset();
        // feeDisplay.textContent = '0.00 ₽';
    }, 1500);
});

// ==================== КНОПКА НАЗАД ====================
document.getElementById('backToProfile').addEventListener('click', function(e) {
    e.preventDefault();
    showToast('↺ Возврат в профиль (демо-режим)');
    setTimeout(() => {
        alert('🏦 Здесь будет страница профиля');
    }, 400);
});

// ==================== ИНИЦИАЛИЗАЦИЯ ====================
// Устанавливаем начальную комиссию
updateFee();

// Дополнительно: фокус на первое поле
recipientName.focus();