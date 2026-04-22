import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import TransactionForm from '../components/TransactionForm';
import { getTransactions, addTransaction, deleteTransaction } from '../services/api';
import { Trash2, ArrowUpRight, ArrowDownRight, DollarSign } from 'lucide-react';

const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const data = await getTransactions();
        setTransactions(data);
      } catch (error) {
        console.error('Failed to fetch transactions', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  const handleAddTransaction = async (transactionData) => {
    try {
      const newTransaction = await addTransaction(transactionData);
      setTransactions([newTransaction, ...transactions]);
    } catch (error) {
      console.error('Failed to add transaction', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTransaction(id);
      setTransactions(transactions.filter(t => t._id !== id));
    } catch (error) {
      console.error('Failed to delete transaction', error);
    }
  };

  const totalExpenses = transactions.reduce((acc, curr) => acc + curr.amount, 0);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center">
            <div className="p-3 rounded-full bg-red-100 text-red-600 mr-4">
              <ArrowDownRight size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Expenses</p>
              <p className="text-2xl font-bold text-gray-900">${totalExpenses.toFixed(2)}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center">
            <div className="p-3 rounded-full bg-brand-100 text-brand-600 mr-4">
              <DollarSign size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Transactions Count</p>
              <p className="text-2xl font-bold text-gray-900">{transactions.length}</p>
            </div>
          </div>
          {/* Placeholder for future AI feature */}
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-sm p-6 flex flex-col justify-center relative overflow-hidden">
             <div className="relative z-10">
               <p className="text-sm font-medium text-indigo-100">AI Insights</p>
               <p className="text-lg font-bold text-white mt-1">Ready for Python AI integration</p>
             </div>
             <div className="absolute -bottom-4 -right-4 opacity-20">
               <ArrowUpRight size={100} color="white" />
             </div>
          </div>
        </div>

        <TransactionForm onAdd={handleAddTransaction} />

        <div className="bg-white shadow-sm border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Transactions</h3>
          </div>
          {transactions.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              No transactions found. Add one above!
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {transactions.map((transaction) => (
                <li key={transaction._id} className="p-6 hover:bg-gray-50 transition-colors flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold">
                        {transaction.category.charAt(0)}
                      </div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-900">{transaction.description}</p>
                      <div className="flex text-sm text-gray-500 space-x-2">
                        <span>{transaction.category}</span>
                        <span>&bull;</span>
                        <span>{new Date(transaction.date).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm font-semibold text-gray-900">
                      ${transaction.amount.toFixed(2)}
                    </span>
                    <button
                      onClick={() => handleDelete(transaction._id)}
                      className="text-gray-400 hover:text-red-500 transition-colors p-1"
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
