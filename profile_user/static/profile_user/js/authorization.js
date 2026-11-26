const phoneInput = document.getElementById('phoneInput');
const passwordInput = document.getElementById('passwordInput');
const loginForm = document.getElementById('loginForm');
const demoFillBtn = document.getElementById('demoFill');
const forgotBtn = document.getElementById('forgotBtn');
const toast = document.getElementById('toastMsg');

function showToast(message, isError = false) {
    toast.style.display = 'block';
    toast.textContent = message;
    toast.style.background = isError ? '#f6e6db' : '#efe2d2';
    toast.style.borderLeftColor = isError ? '#ba6b3a' : '#aa7a44';
    setTimeout(() => {
        toast.style.display = 'none';
    }, 2800);
}

function validatePhone(phone) {
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 12;
}

function handleLogin(event) {
    event.preventDefault();
    let phoneRaw = phoneInput.value.trim();
    const password = passwordInput.value.trim();

    if (!phoneRaw) {
        showToast("Введите номер телефона", true);
        return;
    }
    let phoneDigits = phoneRaw.replace(/\D/g, '');
    if (phoneDigits.length === 10 && !phoneRaw.startsWith('+7')) phoneRaw = '+7' + phoneDigits;
    if (phoneDigits.length === 11 && phoneDigits.startsWith('7')) phoneRaw = '+' + phoneDigits;

    if (!validatePhone(phoneRaw)) {
        showToast("Неверный формат номера", true);
        return;
    }
    if (!password) {
        showToast("Введите пароль", true);
        return;
    }
    if (password.length < 4) {
        showToast("Пароль слишком короткий", true);
        return;
    }

    const rememberMe = document.getElementById('rememberCheck').checked;
    if (rememberMe) {
        localStorage.setItem('bank_remember_phone', phoneRaw);
        localStorage.setItem('bank_remember_flag', 'true');
    } else {
        localStorage.removeItem('bank_remember_phone');
        localStorage.setItem('bank_remember_flag', 'false');
    }

    showToast(`✅ Добро пожаловать! Перенаправление...`);
    setTimeout(() => {
        alert(`🎉 Авторизация успешна (демо-режим)\nТелефон: ${phoneRaw}\nПароль: ${'*'.repeat(password.length)}`);
    }, 800);
}

function fillDemoCredentials() {
    phoneInput.value = "+7 (900) 123-45-67";
    passwordInput.value = "demo1234";
    showToast("📋 Поля заполнены тестовыми данными");
}

function handleForgot() {
    showToast("📩 Код восстановления отправлен на ваш номер (демо)");
}

function loadRememberedPhone() {
    if (localStorage.getItem('bank_remember_flag') === 'true') {
        const saved = localStorage.getItem('bank_remember_phone');
        if (saved) {
            phoneInput.value = saved;
            document.getElementById('rememberCheck').checked = true;
            showToast("🔁 Автовход по сохранённым данным");
        }
    }
}

phoneInput.addEventListener('input', function (e) {
    let v = e.target.value.replace(/\D/g, '');
    if (!v.length) {
        e.target.value = '';
        return;
    }
    if (v.length <= 3) e.target.value = `+7 (${v}`;
    else if (v.length <= 6) e.target.value = `+7 (${v.slice(0, 3)}) ${v.slice(3)}`;
    else if (v.length <= 8) e.target.value = `+7 (${v.slice(0, 3)}) ${v.slice(3, 6)}-${v.slice(6)}`;
    else e.target.value = `+7 (${v.slice(0, 3)}) ${v.slice(3, 6)}-${v.slice(6, 8)}-${v.slice(8, 10)}`;
});

loginForm.addEventListener('submit', handleLogin);
demoFillBtn.addEventListener('click', (e) => {
    e.preventDefault();
    fillDemoCredentials();
});
forgotBtn.addEventListener('click', (e) => {
    e.preventDefault();
    handleForgot();
});
loadRememberedPhone();