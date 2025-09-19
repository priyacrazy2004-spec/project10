-- Create the expenses table for tracking daily spending
CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date DATE NOT NULL,
    category VARCHAR(100) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create an index on date for faster queries
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);

-- Insert some sample data for testing
INSERT INTO expenses (date, category, amount, notes) VALUES
('2024-01-15', 'Food', 25.50, 'Lunch at cafe'),
('2024-01-15', 'Transport', 12.00, 'Bus fare'),
('2024-01-14', 'Food', 45.75, 'Grocery shopping'),
('2024-01-14', 'Entertainment', 18.00, 'Movie ticket'),
('2024-01-13', 'Food', 8.50, 'Coffee'),
('2024-01-13', 'Utilities', 120.00, 'Electricity bill'),
('2024-01-12', 'Food', 32.25, 'Dinner'),
('2024-01-12', 'Transport', 15.00, 'Taxi ride');
