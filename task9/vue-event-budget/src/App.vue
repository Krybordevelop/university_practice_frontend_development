<script setup>
import { computed, ref } from 'vue'

const initialExpenses = [
  { id: 1, name: 'Папір', amount: 200, category: 'materials' },
  { id: 2, name: 'Вода', amount: 160, category: 'food' },
  { id: 3, name: 'Оренда проєктора', amount: 300, category: 'equipment' },
]

const storageKey = 'frontend.event-budget.expenses.v1'
const categoryLabels = {
  materials: 'Матеріали',
  food: 'Частування',
  equipment: 'Техніка',
}
const categories = Object.entries(categoryLabels).map(([value, label]) => ({ value, label }))
const fallbackExpenses = () => initialExpenses.map((expense) => ({ ...expense }))

function isExpenseList(value) {
  if (!Array.isArray(value)) return false

  const ids = new Set()
  return value.every((expense) => {
    if (
      !expense
      || typeof expense !== 'object'
      || !Number.isSafeInteger(expense.id)
      || expense.id < 1
      || ids.has(expense.id)
      || typeof expense.name !== 'string'
      || !expense.name.trim()
      || !Number.isInteger(expense.amount)
      || expense.amount < 1
      || expense.amount > 1_000_000
      || !Object.hasOwn(categoryLabels, expense.category)
    ) {
      return false
    }

    ids.add(expense.id)
    return true
  })
}

function loadExpenses() {
  try {
    const storedExpenses = window.localStorage.getItem(storageKey)
    if (storedExpenses === null) return fallbackExpenses()

    const parsedExpenses = JSON.parse(storedExpenses)
    if (isExpenseList(parsedExpenses)) return parsedExpenses

    console.warn('Збережені витрати мають некоректний формат. Використано початкові дані.')
  } catch (error) {
    console.error('Не вдалося прочитати витрати з localStorage.', error)
  }

  return fallbackExpenses()
}

const expenses = ref(loadExpenses())
const expenseName = ref('')
const expenseAmount = ref(null)
const expenseCategory = ref('materials')
const selectedCategory = ref('all')

const visibleExpenses = computed(() => {
  if (selectedCategory.value === 'all') return expenses.value
  return expenses.value.filter((expense) => expense.category === selectedCategory.value)
})

const visibleTotal = computed(() => (
  visibleExpenses.value.reduce((total, expense) => total + expense.amount, 0)
))

function saveExpenses() {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(expenses.value))
  } catch (error) {
    console.error('Не вдалося зберегти витрати у localStorage.', error)
  }
}

function addExpense() {
  const name = expenseName.value.trim()
  const amount = expenseAmount.value

  if (
    !name
    || !Number.isInteger(amount)
    || amount < 1
    || amount > 1_000_000
    || !Object.hasOwn(categoryLabels, expenseCategory.value)
  ) {
    return
  }

  const usedIds = new Set(expenses.value.map((expense) => expense.id))
  let id = 1
  while (usedIds.has(id)) id += 1

  expenses.value.push({
    id,
    name,
    amount,
    category: expenseCategory.value,
  })
  saveExpenses()
  expenseName.value = ''
  expenseAmount.value = null
}

function removeExpense(id) {
  expenses.value = expenses.value.filter((expense) => expense.id !== id)
  saveExpenses()
}
</script>

<template>
  <main class="page">
    <section class="budget" aria-labelledby="page-title">
      <header class="budget__header">
        <p class="eyebrow">Планування витрат</p>
        <h1 id="page-title">Бюджет події</h1>
        <p class="intro">Додавайте витрати, переглядайте суми за категоріями та зберігайте бюджет.</p>
      </header>

      <form class="expense-form" @submit.prevent="addExpense">
        <div class="field">
          <label for="expense-name">Назва витрати</label>
          <input
            id="expense-name"
            v-model="expenseName"
            type="text"
            autocomplete="off"
            required
            placeholder="Наприклад, Наліпки"
          >
        </div>

        <div class="field">
          <label for="expense-amount">Сума, грн</label>
          <input
            id="expense-amount"
            v-model.number="expenseAmount"
            type="number"
            required
            min="1"
            max="1000000"
            step="1"
            placeholder="80"
          >
        </div>

        <div class="field">
          <label for="expense-category">Категорія</label>
          <select id="expense-category" v-model="expenseCategory">
            <option v-for="category in categories" :key="category.value" :value="category.value">
              {{ category.label }}
            </option>
          </select>
        </div>

        <button class="button button--primary" type="submit">Додати витрату</button>
      </form>

      <div class="list-heading">
        <h2>Витрати</h2>
        <div class="field field--filter">
          <label for="category-filter">Показати</label>
          <select id="category-filter" v-model="selectedCategory">
            <option value="all">Усі категорії</option>
            <option v-for="category in categories" :key="category.value" :value="category.value">
              {{ category.label }}
            </option>
          </select>
        </div>
      </div>

      <ul v-if="visibleExpenses.length" class="expense-list">
        <li v-for="expense in visibleExpenses" :key="expense.id" class="expense">
          <div class="expense__details">
            <span class="expense__name">{{ expense.name }}</span>
            <span class="expense__category">{{ categoryLabels[expense.category] }}</span>
          </div>
          <span class="expense__amount">{{ expense.amount }} грн</span>
          <button
            class="button button--remove"
            type="button"
            :aria-label="`Прибрати витрату ${expense.name}`"
            @click="removeExpense(expense.id)"
          >
            Прибрати
          </button>
        </li>
      </ul>
      <p v-else class="empty-state">У цій категорії поки немає витрат.</p>

      <footer class="total" aria-live="polite">
        <span>Разом</span>
        <strong>{{ visibleTotal }} грн</strong>
      </footer>
    </section>
  </main>
</template>

<style>
:root {
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: #20283a;
  background: #f4f6fb;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

* {
  box-sizing: border-box;
}

body {
  min-width: 320px;
  min-height: 100vh;
  margin: 0;
}

button,
input,
select {
  font: inherit;
}

.page {
  display: grid;
  min-height: 100vh;
  padding: 48px 20px;
  place-items: start center;
}

.budget {
  width: min(100%, 840px);
  padding: clamp(24px, 5vw, 48px);
  border: 1px solid #e3e8f2;
  border-radius: 24px;
  background: #fff;
  box-shadow: 0 18px 55px rgb(34 49 83 / 8%);
}

.budget__header {
  margin-bottom: 32px;
}

.eyebrow {
  margin: 0 0 8px;
  color: #5869c8;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

h1,
h2,
p {
  margin-top: 0;
}

h1 {
  margin-bottom: 10px;
  font-size: clamp(2rem, 5vw, 2.8rem);
  letter-spacing: -0.04em;
}

h2 {
  margin: 0;
  font-size: 1.25rem;
}

.intro {
  max-width: 560px;
  margin-bottom: 0;
  color: #687187;
  line-height: 1.6;
}

.expense-form {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(120px, 0.8fr) minmax(150px, 1fr) auto;
  align-items: end;
  gap: 14px;
  padding: 20px;
  border-radius: 16px;
  background: #f6f7fc;
}

.field {
  display: grid;
  gap: 7px;
}

.field label {
  color: #4a5368;
  font-size: 0.84rem;
  font-weight: 650;
}

.field input,
.field select {
  width: 100%;
  min-height: 44px;
  padding: 0 12px;
  border: 1px solid #dce1ec;
  border-radius: 9px;
  outline: none;
  color: inherit;
  background: #fff;
}

.field input:focus,
.field select:focus {
  border-color: #6878d4;
  box-shadow: 0 0 0 3px rgb(104 120 212 / 15%);
}

.button {
  min-height: 42px;
  padding: 0 14px;
  border: 0;
  border-radius: 9px;
  font-weight: 650;
  cursor: pointer;
}

.button--primary {
  color: #fff;
  background: #4e5fc2;
  white-space: nowrap;
}

.button--primary:hover {
  background: #3e4eaa;
}

.list-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin: 34px 0 12px;
}

.field--filter {
  grid-template-columns: auto minmax(160px, 1fr);
  align-items: center;
}

.expense-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.expense {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 20px;
  min-height: 74px;
  border-bottom: 1px solid #edf0f5;
}

.expense__details {
  display: grid;
  gap: 5px;
}

.expense__name {
  font-weight: 650;
}

.expense__category {
  color: #788196;
  font-size: 0.86rem;
}

.expense__amount {
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  white-space: nowrap;
}

.button--remove {
  color: #a53d4b;
  background: #fff1f2;
}

.button--remove:hover {
  background: #ffe2e5;
}

.empty-state {
  margin: 0;
  padding: 28px 12px;
  border-radius: 12px;
  color: #687187;
  background: #f8f9fc;
  text-align: center;
}

.total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 18px;
  padding-top: 20px;
  font-size: 1.08rem;
}

.total strong {
  color: #3e4eaa;
  font-size: 1.35rem;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 760px) {
  .expense-form {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .button--primary {
    grid-column: span 2;
  }
}

@media (max-width: 520px) {
  .page {
    padding: 16px 10px;
  }

  .budget {
    padding: 22px 16px;
    border-radius: 18px;
  }

  .expense-form {
    grid-template-columns: 1fr;
  }

  .button--primary {
    grid-column: auto;
  }

  .list-heading {
    align-items: start;
    flex-direction: column;
  }

  .field--filter {
    width: 100%;
    grid-template-columns: auto minmax(0, 1fr);
  }

  .expense {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 8px 12px;
    padding: 14px 0;
  }

  .button--remove {
    grid-column: 1 / -1;
    justify-self: start;
  }
}
</style>
