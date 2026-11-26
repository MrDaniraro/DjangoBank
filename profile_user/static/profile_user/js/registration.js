// DOM элементы
const firstName = document.getElementById('firstName');
const lastName = document.getElementById('lastName');
const email = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const password = document.getElementById('password');
const confirmPassword = document.getElementById('confirmPassword');
const secretWord = document.getElementById('secretWord');
const agreeTerms = document.getElementById('agreeTerms');
const registerForm = document.getElementById('registerForm');
const toast = document.getElementById('toastMsg');

function showToast(message, isError = false) {
    toast.style.display = 'block';
    toast.textContent = message;
    toast.style.background = isError ? '#f6e6db' : '#efe2d2';
    toast.style.borderLeftColor = isError ? '#ba6b3a' : '#aa7a44';
    setTimeout(() => {
        toast.style.display = 'none';
    }, 3000);
}

// Валидация телефона
function validatePhone(phone) {
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 12;
}

// Валидация email (базовая)
function validateEmail(emailStr) {
    return /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/.test(emailStr);
}

// Проверка сложности пароля
function isStrongPassword(pwd) {
    return pwd.length >= 6 && /[A-Za-z]/.test(pwd) && /\d/.test(pwd);
}

// Маска для телефона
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

// Обработка регистрации
registerForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const fName = firstName.value.trim();
    const lName = lastName.value.trim();
    const mail = email.value.trim();
    let phoneRaw = phoneInput.value.trim();
    const pwd = password.value.trim();
    const pwdConfirm = confirmPassword.value.trim();
    const secret = secretWord.value.trim();

    if (!fName) {
        showToast("Введите имя", true);
        return;
    }
    if (!lName) {
        showToast("Введите фамилию", true);
        return;
    }
    if (!mail) {
        showToast("Укажите электронную почту", true);
        return;
    }
    if (!validateEmail(mail)) {
        showToast("Некорректный email (пример: name@domain.ru)", true);
        return;
    }

    if (!phoneRaw) {
        showToast("Введите номер телефона", true);
        return;
    }
    let phoneDigits = phoneRaw.replace(/\D/g, '');
    if (phoneDigits.length === 10 && !phoneRaw.startsWith('+7')) phoneRaw = '+7' + phoneDigits;
    if (phoneDigits.length === 11 && phoneDigits.startsWith('7')) phoneRaw = '+' + phoneDigits;
    if (!validatePhone(phoneRaw)) {
        showToast("Неверный формат телефона. Пример: +7 900 123-45-67", true);
        return;
    }

    if (!pwd) {
        showToast("Введите пароль", true);
        return;
    }
    if (!isStrongPassword(pwd)) {
        showToast("Пароль должен содержать минимум 6 символов, буквы и цифры", true);
        return;
    }
    if (pwd !== pwdConfirm) {
        showToast("Пароли не совпадают", true);
        return;
    }
    if (!secret) {
        showToast("Заполните кодовое слово (для восстановления доступа)", true);
        return;
    }
    if (secret.length < 3) {
        showToast("Кодовое слово должно быть не короче 3 символов", true);
        return;
    }
    if (!agreeTerms.checked) {
        showToast("Необходимо принять условия соглашения", true);
        return;
    }

    // здесь имитация отправки на сервер
    showToast("📋 Регистрация проходит...");

    setTimeout(() => {
        alert(`✅ Добро пожаловать, ${fName} ${lName}!\n\nРегистрация успешно завершена.\nТелефон: ${phoneRaw}\nEmail: ${mail}\nКодовое слово: ${secret}\n\nТеперь вы можете войти в приложение.`);
        // В реальном проекте: window.location.href = "/login";
    }, 800);
});

// Подсказка для пароля
password.addEventListener('input', () => {
    const hint = document.getElementById('passwordHint');
    if (password.value.length === 0) hint.style.color = '#9b7a58';
    else if (isStrongPassword(password.value)) hint.style.color = '#6f9e5c';
    else hint.style.color = '#c26e3a';
});

// Кнопка перехода на логин (демо)
document.getElementById('goToLogin').addEventListener('click', (e) => {
    e.preventDefault();
    showToast("↺ Переход на страницу входа (демо-режим)");
    setTimeout(() => alert("http://127.0.0.1:8000/authorization/"), 300);
});