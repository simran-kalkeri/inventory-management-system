import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '../context/AuthContext';
import Navigation from './Navigation';
import InventoryPage from '../pages/InventoryPage';
import AddProductPage from '../pages/AddProductPage';
import ShopPage from '../pages/ShopPage';
import InvoicePage from '../pages/InvoicePage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import './App.css';

const API_URL = 'http://localhost:5000/api';

// Protected Route Component
function ProtectedRoute({ children, requiredRole }) {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (requiredRole && user.role !== requiredRole) {
        // Redirect to appropriate page based on role
        if (user.role === 'admin') {
            return <Navigate to="/inventory" replace />;
        } else {
            return <Navigate to="/shop" replace />;
        }
    }

    return children;
}

// Main App Content (inside AuthProvider)
function AppContent() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useAuth();

    // Fetch products on component mount
    useEffect(() => {
        if (user) {
            fetchProducts();
        }
    }, [user]);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${API_URL}/products`, {
                credentials: 'include'
            });
            const result = await response.json();

            if (result.success) {
                setProducts(result.data);
                setError(null);
            } else {
                setError('Failed to fetch products');
            }
        } catch (err) {
            setError('Error connecting to server: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAddProduct = async (productData) => {
        try {
            const response = await fetch(`${API_URL}/product/add`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(productData),
            });

            const result = await response.json();

            if (result.success) {
                setProducts([result.data, ...products]);
                return { success: true };
            } else {
                return { success: false, message: result.message };
            }
        } catch (err) {
            return { success: false, message: 'Error adding product: ' + err.message };
        }
    };

    const handleUpdateQuantity = async (productId, newQuantity) => {
        try {
            const response = await fetch(`${API_URL}/product/${productId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({ quantity: newQuantity }),
            });

            const result = await response.json();

            if (result.success) {
                setProducts(products.map(p =>
                    p._id === productId ? result.data : p
                ));
                return { success: true };
            } else {
                return { success: false, message: result.message };
            }
        } catch (err) {
            return { success: false, message: 'Error updating quantity: ' + err.message };
        }
    };

    const handleEditProduct = async (productId, updatedData) => {
        try {
            const response = await fetch(`${API_URL}/product/${productId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(updatedData),
            });

            const result = await response.json();

            if (result.success) {
                setProducts(products.map(p =>
                    p._id === productId ? result.data : p
                ));
                return { success: true };
            } else {
                return { success: false, message: result.message };
            }
        } catch (err) {
            return { success: false, message: 'Error editing product: ' + err.message };
        }
    };

    const handleDeleteProduct = async (productId) => {
        try {
            const response = await fetch(`${API_URL}/product/${productId}`, {
                method: 'DELETE',
                credentials: 'include'
            });

            const result = await response.json();

            if (result.success) {
                setProducts(products.filter(p => p._id !== productId));
                return { success: true };
            } else {
                return { success: false, message: result.message };
            }
        } catch (err) {
            return { success: false, message: 'Error deleting product: ' + err.message };
        }
    };

    return (
        <div className="app">
            <Navigation />

            <main className="app-main">
                <Routes>
                    {/* Public routes */}
                    <Route path="/login" element={
                        user ? (
                            <Navigate to={user.role === 'admin' ? '/inventory' : '/shop'} replace />
                        ) : (
                            <LoginPage />
                        )
                    } />
                    <Route path="/register" element={
                        user ? (
                            <Navigate to={user.role === 'admin' ? '/inventory' : '/shop'} replace />
                        ) : (
                            <RegisterPage />
                        )
                    } />

                    {/* Admin routes */}
                    <Route
                        path="/inventory"
                        element={
                            <ProtectedRoute requiredRole="admin">
                                <InventoryPage
                                    products={products}
                                    onUpdateQuantity={handleUpdateQuantity}
                                    onEditProduct={handleEditProduct}
                                    onDeleteProduct={handleDeleteProduct}
                                    loading={loading}
                                    error={error}
                                />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/add-product"
                        element={
                            <ProtectedRoute requiredRole="admin">
                                <AddProductPage onAddProduct={handleAddProduct} />
                            </ProtectedRoute>
                        }
                    />

                    {/* User routes */}
                    <Route
                        path="/shop"
                        element={
                            <ProtectedRoute requiredRole="user">
                                <ShopPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/invoices"
                        element={
                            <ProtectedRoute requiredRole="user">
                                <InvoicePage />
                            </ProtectedRoute>
                        }
                    />

                    {/* Default redirect */}
                    <Route path="/" element={
                        user ? (
                            <Navigate to={user.role === 'admin' ? '/inventory' : '/shop'} replace />
                        ) : (
                            <Navigate to="/login" replace />
                        )
                    } />
                </Routes>
            </main>

            {user && user.role === 'admin' && (
                <footer className="app-footer">
                    <p>Total Products: {products.length}</p>
                </footer>
            )}
        </div>
    );
}

// Main App with AuthProvider wrapper
function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <AppContent />
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
