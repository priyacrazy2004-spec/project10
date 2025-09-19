import { Chart } from "@/components/ui/chart"
// Global variables
let expenses = []
let dailyChart = null

// Initialize the app when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  // Set today's date as default
  document.getElementById("date").valueAsDate = new Date()

  // Load initial data
  loadExpenses()
  loadDailySummary()

  // Set up event listeners
  setupEventListeners()
})

function setupEventListeners() {
  // Form submission
  document.getElementById("expense-form").addEventListener("submit", handleAddExpense)

  // Edit form submission
  document.getElementById("edit-form").addEventListener("submit", handleEditExpense)

  // Modal close events
  document.querySelector(".close").addEventListener("click", closeEditModal)
  document.getElementById("edit-modal").addEventListener("click", function (e) {
    if (e.target === this) {
      closeEditModal()
    }
  })

  // Escape key to close modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeEditModal()
    }
  })
}

async function handleAddExpense(e) {
  e.preventDefault()

  const formData = new FormData(e.target)
  const expenseData = {
    date: formData.get("date"),
    category: formData.get("category"),
    amount: Number.parseFloat(formData.get("amount")),
    notes: formData.get("notes") || "",
  }

  try {
    const response = await fetch("/api/expenses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(expenseData),
    })

    if (response.ok) {
      // Reset form
      e.target.reset()
      document.getElementById("date").valueAsDate = new Date()

      // Reload data
      await loadExpenses()
      await loadDailySummary()

      showNotification("Expense added successfully!", "success")
    } else {
      throw new Error("Failed to add expense")
    }
  } catch (error) {
    console.error("Error adding expense:", error)
    showNotification("Failed to add expense. Please try again.", "error")
  }
}

async function loadExpenses() {
  try {
    const response = await fetch("/api/expenses")
    expenses = await response.json()
    renderExpensesTable()
  } catch (error) {
    console.error("Error loading expenses:", error)
    showNotification("Failed to load expenses.", "error")
  }
}

function renderExpensesTable() {
  const tbody = document.getElementById("expenses-tbody")

  if (expenses.length === 0) {
    tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: #666; padding: 40px;">
                    No expenses recorded yet. Add your first expense above!
                </td>
            </tr>
        `
    return
  }

  tbody.innerHTML = expenses
    .map(
      (expense) => `
        <tr>
            <td>${formatDate(expense.date)}</td>
            <td>
                <span class="category-badge category-${expense.category.toLowerCase()}">
                    ${expense.category}
                </span>
            </td>
            <td class="amount">$${Number.parseFloat(expense.amount).toFixed(2)}</td>
            <td>${expense.notes || "-"}</td>
            <td>
                <button class="btn-edit" onclick="openEditModal(${expense.id})">Edit</button>
                <button class="btn-danger" onclick="deleteExpense(${expense.id})">Delete</button>
            </td>
        </tr>
    `,
    )
    .join("")
}

async function loadDailySummary() {
  try {
    const response = await fetch("/api/daily-summary")
    const summaryData = await response.json()
    renderChart(summaryData)
  } catch (error) {
    console.error("Error loading daily summary:", error)
  }
}

function renderChart(summaryData) {
  const ctx = document.getElementById("dailyChart").getContext("2d")

  // Destroy existing chart if it exists
  if (dailyChart) {
    dailyChart.destroy()
  }

  // Prepare data for the last 30 days
  const last30Days = []
  const today = new Date()

  for (let i = 29; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    last30Days.push(date.toISOString().split("T")[0])
  }

  // Map summary data to chart data
  const chartData = last30Days.map((date) => {
    const dayData = summaryData.find((item) => item.date === date)
    return dayData ? Number.parseFloat(dayData.total) : 0
  })

  const chartLabels = last30Days.map((date) => {
    const d = new Date(date)
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  })

  dailyChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: chartLabels,
      datasets: [
        {
          label: "Daily Spending",
          data: chartData,
          backgroundColor: "rgba(102, 126, 234, 0.6)",
          borderColor: "rgba(102, 126, 234, 1)",
          borderWidth: 1,
          borderRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value) => "$" + value.toFixed(0),
          },
        },
        x: {
          ticks: {
            maxRotation: 45,
            minRotation: 45,
          },
        },
      },
      elements: {
        bar: {
          borderRadius: 4,
        },
      },
    },
  })
}

function openEditModal(expenseId) {
  const expense = expenses.find((e) => e.id === expenseId)
  if (!expense) return

  // Populate form fields
  document.getElementById("edit-id").value = expense.id
  document.getElementById("edit-date").value = expense.date
  document.getElementById("edit-category").value = expense.category
  document.getElementById("edit-amount").value = expense.amount
  document.getElementById("edit-notes").value = expense.notes || ""

  // Show modal
  document.getElementById("edit-modal").style.display = "block"
}

function closeEditModal() {
  document.getElementById("edit-modal").style.display = "none"
}

async function handleEditExpense(e) {
  e.preventDefault()

  const formData = new FormData(e.target)
  const expenseId = formData.get("id") || document.getElementById("edit-id").value
  const expenseData = {
    date: formData.get("date"),
    category: formData.get("category"),
    amount: Number.parseFloat(formData.get("amount")),
    notes: formData.get("notes") || "",
  }

  try {
    const response = await fetch(`/api/expenses/${expenseId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(expenseData),
    })

    if (response.ok) {
      closeEditModal()
      await loadExpenses()
      await loadDailySummary()
      showNotification("Expense updated successfully!", "success")
    } else {
      throw new Error("Failed to update expense")
    }
  } catch (error) {
    console.error("Error updating expense:", error)
    showNotification("Failed to update expense. Please try again.", "error")
  }
}

async function deleteExpense(expenseId) {
  if (!confirm("Are you sure you want to delete this expense?")) {
    return
  }

  try {
    const response = await fetch(`/api/expenses/${expenseId}`, {
      method: "DELETE",
    })

    if (response.ok) {
      await loadExpenses()
      await loadDailySummary()
      showNotification("Expense deleted successfully!", "success")
    } else {
      throw new Error("Failed to delete expense")
    }
  } catch (error) {
    console.error("Error deleting expense:", error)
    showNotification("Failed to delete expense. Please try again.", "error")
  }
}

function formatDate(dateString) {
  const date = new Date(dateString)
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

function showNotification(message, type = "info") {
  // Create notification element
  const notification = document.createElement("div")
  notification.className = `notification notification-${type}`
  notification.textContent = message

  // Add to page
  document.body.appendChild(notification)

  // Show notification
  setTimeout(() => {
    notification.classList.add("show")
  }, 100)

  // Remove notification after 3 seconds
  setTimeout(() => {
    notification.classList.remove("show")
    setTimeout(() => {
      document.body.removeChild(notification)
    }, 300)
  }, 3000)
}
