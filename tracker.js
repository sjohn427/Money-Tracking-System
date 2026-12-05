"use strict";

class Transaction {
  constructor({id, cents, date, description}) {
    Object.assign(this, {id, cents, date, description});
  }
}

class Income extends Transaction {
  kind = "Income";
}

class Expense extends Transaction {
  kind = "Expense";
  constructor(entry) {
    super(entry);
    this.category = entry.category;
  }
}

class MoneyTracker {
  static storageKey = "money-tracking-system.v1";

  constructor(storage) {
    this.storage = storage;
    const saved = JSON.parse(storage.getItem(MoneyTracker.storageKey) ?? "[]");
    this.entries = saved.map(entry => entry.kind === "Income" ? new Income(entry) : new Expense(entry));
  }

  save(entries) {
    this.storage.setItem(MoneyTracker.storageKey, JSON.stringify(entries));
    this.entries = entries;
  }

  add(entry) {
    this.save([entry, ...this.entries]);
  }

  remove(id) {
    this.save(this.entries.filter(entry => entry.id !== id));
  }

  totals() {
    let income = 0;
    let expenses = 0;
    for (const entry of this.entries) {
      if (entry instanceof Income) income += entry.cents;
      else expenses += entry.cents;
    }
    return {income, expenses, balance: income - expenses};
  }
}

const form = document.querySelector("#entry");
const kind = document.querySelector("#kind");
const category = document.querySelector("#category");
const date = document.querySelector("#date");
const amount = document.querySelector("#amount");
const description = document.querySelector("#description");
const feedback = document.querySelector("#feedback");
const rows = document.querySelector("#transactions");
const dollars = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD"});

function resetDate() {
  const today = new Date();
  const local = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
  date.value = local.toISOString().slice(0, 10);
}

function updateCategory() {
  const isExpense = kind.value === "Expense";
  document.querySelector("#category-field").hidden = !isExpense;
  category.disabled = !isExpense;
  category.required = isExpense;
}

function start() {
  let tracker;
  try {
    tracker = new MoneyTracker(localStorage);
  } catch {
    feedback.textContent = "The saved transactions could not be opened. Check browser storage permissions and reload.";
    form.querySelector("button").disabled = true;
    return;
  }

  function render() {
    for (const [id, cents] of Object.entries(tracker.totals())) {
      document.getElementById(id).textContent = dollars.format(cents / 100);
    }

    const hasEntries = tracker.entries.length > 0;
    document.querySelector("#empty").hidden = hasEntries;
    document.querySelector("#table-wrap").hidden = !hasEntries;
    rows.replaceChildren();
    for (const entry of tracker.entries) {
      const row = rows.insertRow();
      row.insertCell().textContent = entry.date;
      row.insertCell().textContent = entry.description;
      const badge = document.createElement("span");
      badge.className = "badge " + entry.kind.toLowerCase();
      badge.textContent = entry.kind;
      row.insertCell().append(badge);
      row.insertCell().textContent = entry.category ?? "—";
      const amountCell = row.insertCell();
      amountCell.className = entry.kind.toLowerCase();
      amountCell.textContent = (entry instanceof Income ? "+" : "−") + dollars.format(entry.cents / 100);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "delete";
      button.textContent = "Delete";
      button.setAttribute("aria-label", "Delete " + entry.description);
      button.addEventListener("click", () => {
        if (!window.confirm("Delete this transaction?")) return;
        try {
          tracker.remove(entry.id);
        } catch {
          feedback.textContent = "The transaction could not be deleted. Check your browser storage settings.";
          return;
        }
        render();
        feedback.textContent = "Transaction deleted.";
        (rows.querySelector("button") ?? kind).focus();
      });
      row.insertCell().append(button);
    }
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const [whole, fraction = ""] = amount.value.split(".");
    const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
    if (!Number.isSafeInteger(cents) || cents <= 0 || cents > 99999999999) {
      feedback.textContent = "Enter an amount from $0.01 to $999,999,999.99.";
      amount.focus();
      return;
    }
    if (!description.value.trim()) {
      feedback.textContent = "Enter a description.";
      description.focus();
      return;
    }
    const entry = {
      id: crypto.randomUUID(),
      cents,
      date: date.value,
      description: description.value.trim(),
      category: category.value
    };
    try {
      tracker.add(kind.value === "Income" ? new Income(entry) : new Expense(entry));
    } catch {
      feedback.textContent = "The transaction could not be saved. Check your browser storage settings.";
      return;
    }
    form.reset();
    resetDate();
    updateCategory();
    render();
    feedback.textContent = "Transaction added.";
    kind.focus();
  });

  kind.addEventListener("change", updateCategory);
  resetDate();
  updateCategory();
  render();
}

start();
