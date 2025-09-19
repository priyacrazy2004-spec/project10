"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface Expense {
  id: string
  description: string
  amount: number
  date: string
}

export default function ExpenseTracker() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [description, setDescription] = useState("")
  const [amount, setAmount] = useState("")
  const [date, setDate] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)

  // Load expenses from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("expenses")
    if (saved) {
      setExpenses(JSON.parse(saved))
    }
  }, [])

  // Save expenses to localStorage whenever expenses change
  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses))
  }, [expenses])

  const addExpense = () => {
    if (!description || !amount || !date) return

    const newExpense: Expense = {
      id: Date.now().toString(),
      description,
      amount: Number.parseFloat(amount),
      date,
    }

    setExpenses([...expenses, newExpense])
    setDescription("")
    setAmount("")
    setDate("")
  }

  const deleteExpense = (id: string) => {
    setExpenses(expenses.filter((exp) => exp.id !== id))
  }

  const startEdit = (expense: Expense) => {
    setEditingId(expense.id)
    setDescription(expense.description)
    setAmount(expense.amount.toString())
    setDate(expense.date)
  }

  const saveEdit = () => {
    if (!editingId || !description || !amount || !date) return

    setExpenses(
      expenses.map((exp) =>
        exp.id === editingId ? { ...exp, description, amount: Number.parseFloat(amount), date } : exp,
      ),
    )

    setEditingId(null)
    setDescription("")
    setAmount("")
    setDate("")
  }

  const cancelEdit = () => {
    setEditingId(null)
    setDescription("")
    setAmount("")
    setDate("")
  }

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0)

  // Group expenses by date for daily summary
  const dailySummary = expenses.reduce(
    (acc, exp) => {
      acc[exp.date] = (acc[exp.date] || 0) + exp.amount
      return acc
    },
    {} as Record<string, number>,
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center py-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Daily Expense </h1>
          <p className="text-gray-600">Keep track of your daily expenses</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <div className="text-2xl">💵</div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Expenses</p>
                  <p className="text-2xl font-bold text-gray-900">₹{totalExpenses.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <div className="text-2xl">📅</div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Entries</p>
                  <p className="text-2xl font-bold text-gray-900">{expenses.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <div className="text-2xl">📈</div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg per Day</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ₹
                    {Object.keys(dailySummary).length > 0
                      ? (totalExpenses / Object.keys(dailySummary).length).toFixed(2)
                      : "0.00"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Add/Edit Expense Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-xl">➕</span>
              {editingId ? "Edit Expense" : "Add New Expense"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Coffee, lunch, etc."
                />
              </div>
              <div>
                <Label htmlFor="amount">Amount (₹)</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="date">Date</Label>
                <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="flex items-end gap-2">
                {editingId ? (
                  <>
                    <Button onClick={saveEdit} className="flex-1">
                      Save
                    </Button>
                    <Button onClick={cancelEdit} variant="outline">
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button onClick={addExpense} className="flex-1">
                    Add Expense
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Daily Summary */}
        {Object.keys(dailySummary).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>📊 Daily Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {Object.entries(dailySummary)
                  .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
                  .map(([date, total]) => (
                    <div key={date} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium">{new Date(date).toLocaleDateString()}</span>
                      <span className="font-bold text-lg">${total.toFixed(2)}</span>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Expenses List */}
        <Card>
          <CardHeader>
            <CardTitle>📝 Recent Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            {expenses.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No expenses yet. Add your first expense above!</p>
            ) : (
              <div className="space-y-2">
                {expenses
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((expense) => (
                    <div
                      key={expense.id}
                      className="flex items-center justify-between p-4 bg-white border rounded-lg shadow-sm"
                    >
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{expense.description}</h3>
                        <p className="text-sm text-gray-500">{new Date(expense.date).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-bold text-gray-900">${expense.amount.toFixed(2)}</span>
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" onClick={() => startEdit(expense)}>
                            ✏️
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => deleteExpense(expense.id)}>
                            🗑️
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
