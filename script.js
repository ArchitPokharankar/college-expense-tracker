/**************** FIREBASE SETUP ****************/
const firebaseConfig = {
  apiKey: "AIzaSyB3xtccYbqBy_i8Jw4SpQZlCAauCp8IUZ4",
  authDomain: "college-expense-tracker-abead.firebaseapp.com",
  projectId: "college-expense-tracker-abead",
  storageBucket: "college-expense-tracker-abead.appspot.com",
  messagingSenderId: "779541751634",
  appId: "1:779541751634:web:a78aa56db58b0e171afc8b"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
firebase.auth().signInAnonymously();

const docRef = db.collection("tracker").doc("main");

/**************** DOM ****************/
const totalReceivedEl = document.getElementById("totalReceived");
const totalSpentEl = document.getElementById("totalSpent");
const balanceEl = document.getElementById("balance");
const paymentsList = document.getElementById("paymentsList");
const expensesList = document.getElementById("expensesList");

/**************** DATA ****************/
let payments = [];
let expenses = [];

/**************** LOAD ****************/
async function loadData() {
  const snap = await docRef.get();
  if (!snap.exists) return alert("❌ No data in Firebase");

  payments = snap.data().payments || [];
  expenses = snap.data().expenses || [];
  render();
}

/**************** SAVE ****************/
function saveData() {
  return docRef.set({ payments, expenses });
}

/**************** RENDER ****************/
function render() {
  paymentsList.innerHTML = "";
  expensesList.innerHTML = "";

  let totalReceived = 0;
  let totalSpent = 0;

  payments.forEach((p, i) => {
    totalReceived += p.amount;
    paymentsList.innerHTML += `
      <li>${p.name} — ₹${p.amount} (${p.mode})
        <button onclick="removePayment(${i})">❌</button>
      </li>`;
  });

  expenses.forEach((e, i) => {
    totalSpent += e.amount;
    expensesList.innerHTML += `
      <li>${e.title} — ₹${e.amount}
        <button onclick="removeExpense(${i})">❌</button>
      </li>`;
  });

  totalReceivedEl.textContent = totalReceived;
  totalSpentEl.textContent = totalSpent;
  balanceEl.textContent = totalReceived - totalSpent;
}

/**************** ACTIONS ****************/
async function addPayment() {
  if (!pName.value || !pAmount.value) return;
  payments.push({
    name: pName.value.trim(),
    amount: Number(pAmount.value),
    mode: pMode.value,
    date: new Date().toLocaleDateString()
  });
  await saveData();
  render();
}

async function addExpense() {
  if (!eTitle.value || !eAmount.value) return;
  expenses.push({
    title: eTitle.value.trim(),
    amount: Number(eAmount.value),
    date: new Date().toLocaleDateString()
  });
  await saveData();
  render();
}

async function removePayment(i) {
  payments.splice(i, 1);
  await saveData();
  render();
}

async function removeExpense(i) {
  expenses.splice(i, 1);
  await saveData();
  render();
}

function saveBackup() {
  const blob = new Blob(
    [JSON.stringify({ payments, expenses }, null, 2)],
    { type: "application/json" }
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "college-expense-backup.json";
  a.click();
}

/**************** INIT ****************/
loadData();
