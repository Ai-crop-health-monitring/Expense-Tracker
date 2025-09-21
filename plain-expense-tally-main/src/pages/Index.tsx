import React, { useState, useEffect } from 'react';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, DollarSign, TrendingUp, PieChart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

interface Expense {
  id: string;
  name: string;
  amount: number;
  category: string;
  date: string;
}

const CATEGORIES = [
  'Food',
  'Transport',
  'Entertainment',
  'Shopping',
  'Utilities',
  'Health',
  'Other'
];

const CATEGORY_COLORS = {
  Food: 'hsl(25, 85%, 60%)',
  Transport: 'hsl(210, 85%, 60%)',
  Entertainment: 'hsl(280, 85%, 60%)',
  Shopping: 'hsl(340, 85%, 60%)',
  Utilities: 'hsl(180, 85%, 60%)',
  Health: 'hsl(120, 85%, 60%)',
  Other: 'hsl(60, 85%, 60%)'
};

const Index = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    category: ''
  });
  const { toast } = useToast();

  // Load expenses from localStorage on component mount
  useEffect(() => {
    const savedExpenses = localStorage.getItem('dailyExpenses');
    if (savedExpenses) {
      setExpenses(JSON.parse(savedExpenses));
    }
  }, []);

  // Save expenses to localStorage whenever expenses change
  useEffect(() => {
    localStorage.setItem('dailyExpenses', JSON.stringify(expenses));
  }, [expenses]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.amount || !formData.category) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields.",
        variant: "destructive"
      });
      return;
    }

    const amount = parseFloat(formData.amount);
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid positive amount.",
        variant: "destructive"
      });
      return;
    }

    const newExpense: Expense = {
      id: Date.now().toString(),
      name: formData.name,
      amount: amount,
      category: formData.category,
      date: new Date().toLocaleDateString()
    };

    setExpenses(prev => [newExpense, ...prev]);
    setFormData({ name: '', amount: '', category: '' });
    
    toast({
      title: "Expense Added",
      description: `${formData.name} - $${amount.toFixed(2)} added successfully.`,
    });
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(expense => expense.id !== id));
    toast({
      title: "Expense Deleted",
      description: "Expense removed from your tracker.",
    });
  };

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  // Prepare chart data
  const categoryTotals = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {} as Record<string, number>);

  const chartData = {
    labels: Object.keys(categoryTotals),
    datasets: [
      {
        data: Object.values(categoryTotals),
        backgroundColor: Object.keys(categoryTotals).map(category => CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS]),
        borderWidth: 2,
        borderColor: '#ffffff',
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 20,
          usePointStyle: true,
          font: {
            size: 12,
            family: 'Inter, sans-serif'
          }
        }
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.parsed || 0;
            const percentage = ((value / totalExpenses) * 100).toFixed(1);
            return `${label}: $${value.toFixed(2)} (${percentage}%)`;
          }
        }
      }
    }
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-foreground">Daily Expense Tracker</h1>
          <p className="text-muted-foreground text-lg">Take control of your finances with smart expense tracking</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-primary p-6 text-primary-foreground shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-primary-foreground/80 text-sm font-medium">Total Expenses</p>
                <p className="text-3xl font-bold">${totalExpenses.toFixed(2)}</p>
              </div>
              <DollarSign className="h-10 w-10 text-primary-foreground/80" />
            </div>
          </Card>
          
          <Card className="bg-gradient-success p-6 text-secondary-foreground shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-secondary-foreground/80 text-sm font-medium">Total Entries</p>
                <p className="text-3xl font-bold">{expenses.length}</p>
              </div>
              <TrendingUp className="h-10 w-10 text-secondary-foreground/80" />
            </div>
          </Card>

          <Card className="bg-gradient-card p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Categories</p>
                <p className="text-3xl font-bold text-foreground">{Object.keys(categoryTotals).length}</p>
              </div>
              <PieChart className="h-10 w-10 text-muted-foreground" />
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Add Expense Form */}
          <Card className="bg-gradient-card p-6 shadow-lg">
            <h2 className="text-2xl font-semibold mb-6 text-foreground">Add New Expense</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="expense-name" className="text-foreground font-medium">Expense Name</Label>
                <Input
                  id="expense-name"
                  type="text"
                  placeholder="e.g., Lunch, Gas, Movie tickets"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="mt-1 transition-smooth focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div>
                <Label htmlFor="expense-amount" className="text-foreground font-medium">Amount ($)</Label>
                <Input
                  id="expense-amount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  className="mt-1 transition-smooth focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div>
                <Label htmlFor="expense-category" className="text-foreground font-medium">Category</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
                  <SelectTrigger className="mt-1 transition-smooth focus:ring-2 focus:ring-primary">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(category => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <Button type="submit" className="w-full bg-primary hover:bg-primary-dark transition-smooth text-primary-foreground font-medium py-2.5">
                Add Expense
              </Button>
            </form>
          </Card>

          {/* Chart */}
          <Card className="bg-gradient-card p-6 shadow-lg">
            <h2 className="text-2xl font-semibold mb-6 text-foreground">Expense Breakdown</h2>
            {expenses.length > 0 ? (
              <div className="h-80">
                <Pie data={chartData} options={chartOptions} />
              </div>
            ) : (
              <div className="h-80 flex items-center justify-center">
                <div className="text-center">
                  <PieChart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No expenses yet. Add your first expense to see the breakdown!</p>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Expense List */}
        <Card className="bg-gradient-card shadow-lg">
          <div className="p-6">
            <h2 className="text-2xl font-semibold mb-6 text-foreground">Recent Expenses</h2>
            {expenses.length > 0 ? (
              <div className="space-y-3">
                {expenses.map(expense => (
                  <div key={expense.id} className="flex items-center justify-between p-4 bg-background rounded-lg border border-border hover:bg-accent transition-smooth">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full" 
                          style={{ backgroundColor: CATEGORY_COLORS[expense.category as keyof typeof CATEGORY_COLORS] }}
                        />
                        <div>
                          <h3 className="font-medium text-foreground">{expense.name}</h3>
                          <p className="text-sm text-muted-foreground">{expense.category} • {expense.date}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-semibold text-foreground">${expense.amount.toFixed(2)}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteExpense(expense.id)}
                        className="text-destructive hover:bg-destructive hover:text-destructive-foreground transition-smooth"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <DollarSign className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground text-lg">No expenses recorded yet</p>
                <p className="text-muted-foreground">Start tracking by adding your first expense above!</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Index;