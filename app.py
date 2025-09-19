from flask import Flask, render_template, request, jsonify, redirect, url_for
import sqlite3
from datetime import datetime, timedelta
import os

app = Flask(__name__)

# Database configuration
DATABASE = 'expenses.db'

def get_db_connection():
    """Create a database connection"""
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initialize the database with the schema"""
    with open('scripts/01_create_expenses_table.sql', 'r') as f:
        sql_script = f.read()
    
    conn = get_db_connection()
    conn.executescript(sql_script)
    conn.close()

@app.route('/')
def index():
    """Main page showing expense form and list"""
    return render_template('index.html')

@app.route('/api/expenses', methods=['GET'])
def get_expenses():
    """Get all expenses in reverse chronological order"""
    conn = get_db_connection()
    expenses = conn.execute(
        'SELECT * FROM expenses ORDER BY date DESC, created_at DESC'
    ).fetchall()
    conn.close()
    
    return jsonify([dict(expense) for expense in expenses])

@app.route('/api/expenses', methods=['POST'])
def add_expense():
    """Add a new expense"""
    data = request.get_json()
    
    if not all(key in data for key in ['date', 'category', 'amount']):
        return jsonify({'error': 'Missing required fields'}), 400
    
    conn = get_db_connection()
    conn.execute(
        'INSERT INTO expenses (date, category, amount, notes) VALUES (?, ?, ?, ?)',
        (data['date'], data['category'], data['amount'], data.get('notes', ''))
    )
    conn.commit()
    conn.close()
    
    return jsonify({'message': 'Expense added successfully'}), 201

@app.route('/api/expenses/<int:expense_id>', methods=['PUT'])
def update_expense(expense_id):
    """Update an existing expense"""
    data = request.get_json()
    
    conn = get_db_connection()
    conn.execute(
        '''UPDATE expenses 
           SET date = ?, category = ?, amount = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
           WHERE id = ?''',
        (data['date'], data['category'], data['amount'], data.get('notes', ''), expense_id)
    )
    conn.commit()
    conn.close()
    
    return jsonify({'message': 'Expense updated successfully'})

@app.route('/api/expenses/<int:expense_id>', methods=['DELETE'])
def delete_expense(expense_id):
    """Delete an expense"""
    conn = get_db_connection()
    conn.execute('DELETE FROM expenses WHERE id = ?', (expense_id,))
    conn.commit()
    conn.close()
    
    return jsonify({'message': 'Expense deleted successfully'})

@app.route('/api/daily-summary')
def daily_summary():
    """Get daily expense totals for the last 30 days"""
    end_date = datetime.now().date()
    start_date = end_date - timedelta(days=30)
    
    conn = get_db_connection()
    summary = conn.execute(
        '''SELECT date, SUM(amount) as total
           FROM expenses 
           WHERE date BETWEEN ? AND ?
           GROUP BY date
           ORDER BY date''',
        (start_date, end_date)
    ).fetchall()
    conn.close()
    
    return jsonify([dict(row) for row in summary])

if __name__ == '__main__':
    # Initialize database on first run
    if not os.path.exists(DATABASE):
        init_db()
    
    app.run(debug=True)
