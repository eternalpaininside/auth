"use strict";

const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = "demo-trade-26";
const SESSION_KEY = "algotrade.native.demo-session";

const form = document.querySelector("#login-form");
const email = document.querySelector("#email");
const password = document.querySelector("#password");
const remember = document.querySelector("#remember");
const submit = document.querySelector("#submit");
const status = document.querySelector("#status");
const signIn = document.querySelector("#sign-in");
const account = document.querySelector("#account");
const logout = document.querySelector("#logout");

const normalizeEmail = (value) => value.trim().toLowerCase();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function showStatus(message, kind = "") {
  status.dataset.kind = kind;
  status.textContent = message;
}

function setFieldError(input, message = "") {
  const hint = document.getElementById(`${input.id}-error`);
  hint.textContent = message;
  hint.hidden = message === "";

  if (message) {
    input.setAttribute("aria-invalid", "true");
  } else {
    input.removeAttribute("aria-invalid");
  }
}

function validateFields() {
  setFieldError(
    email,
    email.validity.valueMissing || email.validity.typeMismatch
      ? "Введите корректную почту, например demo@example.com."
      : "",
  );

  const length = password.value.length;
  setFieldError(password, length < 8 || length > 64 ? "Пароль должен содержать от 8 до 64 символов." : "");

  const invalid = form.querySelector('[aria-invalid="true"]');
  if (invalid) {
    showStatus("Проверьте выделенные поля.", "error");
    invalid.focus();
    return false;
  }
  return true;
}

function saveSession(profile) {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    const storage = remember.checked ? localStorage : sessionStorage;
    storage.setItem(SESSION_KEY, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}

function restoreSession() {
  for (const storageName of ["localStorage", "sessionStorage"]) {
    try {
      const raw = window[storageName].getItem(SESSION_KEY);
      const profile = raw ? JSON.parse(raw) : null;
      if (profile && typeof profile.label === "string" && profile.label) {
        return profile;
      }
    } catch {
      // Продолжаем запуск, если хранилище недоступно или запись повреждена.
    }
  }
  return null;
}

function showAccount(profile, moveFocus = true, saved = true) {
  password.value = "";
  signIn.hidden = true;
  account.hidden = false;
  const note = saved ? "" : " Браузер не смог сохранить сессию.";
  showStatus(`Вы вошли как ${profile.label}.${note}`, "success");
  if (moveFocus) status.focus();
}

async function handleSubmit(event) {
  event.preventDefault();
  if (submit.disabled) return;

  showStatus("");
  email.value = normalizeEmail(email.value);
  if (!validateFields()) return;

  const matches = email.value === DEMO_EMAIL && password.value === DEMO_PASSWORD;
  submit.disabled = true;
  submit.textContent = "Проверяем…";
  showStatus("Проверяем данные…");
  await sleep(350);
  submit.disabled = false;
  submit.textContent = "Войти";

  if (!matches) {
    showStatus("Почта или пароль не совпадают с учебной парой.", "error");
    password.focus();
    return;
  }

  const profile = { label: DEMO_EMAIL };
  showAccount(profile, true, saveSession(profile));
}

form.addEventListener("submit", handleSubmit);

for (const input of [email, password]) {
  input.addEventListener("input", () => {
    setFieldError(input);
    if (!submit.disabled) showStatus("");
  });
}

for (const button of document.querySelectorAll("[data-provider]")) {
  button.addEventListener("click", () => {
    if (submit.disabled) return;
    const profile = { label: `демо-пользователь ${button.dataset.provider}` };
    showAccount(profile, true, saveSession(profile));
  });
}

logout.addEventListener("click", () => {
  for (const storageName of ["localStorage", "sessionStorage"]) {
    try {
      window[storageName].removeItem(SESSION_KEY);
    } catch {
      // Выход из интерфейса доступен даже при заблокированном хранилище.
    }
  }

  account.hidden = true;
  signIn.hidden = false;
  remember.checked = false;
  showStatus("Вы вышли из учебной сессии.");
  email.focus();
});

const savedProfile = restoreSession();
if (savedProfile) showAccount(savedProfile, false);
