import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navigation from '../components/Navigation';
import '../components/App.css';

function InvoicePage() {
    const [purchases, setPurchases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [grandTotal, setGrandTotal] = useState(0);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        // Redirect admins away from this page
        if (user && user.role === 'admin') {
            navigate('/inventory');
            return;
        }

        fetchPurchaseHistory();
    }, [user, navigate]);

    const fetchPurchaseHistory = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/purchases', {
                credentials: 'include'
            });

            const data = await response.json();

            if (data.success) {
                setPurchases(data.data);
                setGrandTotal(data.grandTotal || 0);
            } else {
                setError(data.message || 'Failed to fetch purchases');
            }
        } catch (err) {
            setError('Error connecting to server');
            console.error('Error fetching purchases:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="app">
            <Navigation />
            <div className="container">
                <div className="page-header">
                    <h1>My Orders</h1>
                    <p className="subtitle">View your purchase history and invoices</p>
                </div>

                {loading ? (
                    <div className="loading-state">
                        <p>Loading your orders...</p>
                    </div>
                ) : error ? (
                    <div className="error-message">
                        <p>{error}</p>
                    </div>
                ) : purchases.length === 0 ? (
                    <div className="empty-state">
                        <h2>No Orders Yet</h2>
                        <p>You haven't made any purchases yet.</p>
                        <button onClick={() => navigate('/shop')} className="btn-primary">
                            Start Shopping
                        </button>
                    </div>
                ) : (
                    <div className="invoices-container">
                        {purchases.map((purchase) => (
                            <div key={purchase._id} className="invoice-card">
                                <div className="invoice-header">
                                    <div>
                                        <h3>Order #{purchase._id.slice(-8).toUpperCase()}</h3>
                                        <p className="invoice-date">{formatDate(purchase.purchaseDate)}</p>
                                    </div>
                                    <div className="invoice-total">
                                        <span className="total-label">Total</span>
                                        <span className="total-amount">₹{purchase.totalAmount.toFixed(2)}</span>
                                    </div>
                                </div>

                                <div className="invoice-items">
                                    <table className="invoice-table">
                                        <thead>
                                            <tr>
                                                <th>Product</th>
                                                <th>Price</th>
                                                <th>Quantity</th>
                                                <th>Subtotal</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {purchase.items.map((item, index) => (
                                                <tr key={index}>
                                                    <td className="product-name">{item.productName}</td>
                                                    <td>₹{item.price.toFixed(2)}</td>
                                                    <td>{item.quantity}</td>
                                                    <td className="subtotal">₹{item.subtotal.toFixed(2)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ))}

                        <div className="grand-total-card">
                            <div className="grand-total-content">
                                <h2>Grand Total</h2>
                                <p className="grand-total-amount">₹{grandTotal.toFixed(2)}</p>
                                <p className="total-orders">{purchases.length} {purchases.length === 1 ? 'order' : 'orders'}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default InvoicePage;
