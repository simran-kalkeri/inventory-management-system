import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navigation() {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout, isAdmin, isUser } = useAuth();

    const isActive = (path) => location.pathname === path;

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <nav className="navigation">
            <div className="nav-content">
                <div className="nav-brand">
                    <span className="nav-icon">📊</span>
                    <span className="nav-title">Inventory System</span>
                </div>

                <div className="nav-links">
                    {!user ? (
                        // Not logged in
                        <>
                            <Link
                                to="/login"
                                className={`nav-link ${isActive('/login') ? 'active' : ''}`}
                            >
                                <span className="link-icon">🔐</span>
                                <span>Login</span>
                            </Link>
                            <Link
                                to="/register"
                                className={`nav-link ${isActive('/register') ? 'active' : ''}`}
                            >
                                <span className="link-icon">✨</span>
                                <span>Register</span>
                            </Link>
                        </>
                    ) : isAdmin ? (
                        // Admin user
                        <>
                            <Link
                                to="/inventory"
                                className={`nav-link ${isActive('/inventory') ? 'active' : ''}`}
                            >
                                <span className="link-icon">📦</span>
                                <span>Inventory</span>
                            </Link>
                            <Link
                                to="/add-product"
                                className={`nav-link ${isActive('/add-product') ? 'active' : ''}`}
                            >
                                <span className="link-icon">➕</span>
                                <span>Add Product</span>
                            </Link>
                            <div className="nav-user">
                                <span className="user-name">{user.name}</span>
                                <span className="user-role-badge admin">Admin</span>
                            </div>
                            <button onClick={handleLogout} className="nav-link logout-btn">
                                <span className="link-icon">🚪</span>
                                <span>Logout</span>
                            </button>
                        </>
                    ) : isUser ? (
                        // Regular user
                        <>
                            <Link
                                to="/shop"
                                className={`nav-link ${isActive('/shop') ? 'active' : ''}`}
                            >
                                <span className="link-icon">🛍️</span>
                                <span>Shop</span>
                            </Link>
                            <Link
                                to="/invoices"
                                className={`nav-link ${isActive('/invoices') ? 'active' : ''}`}
                            >
                                <span className="link-icon">📄</span>
                                <span>My Orders</span>
                            </Link>
                            <div className="nav-user">
                                <span className="user-name">{user.name}</span>
                                <span className="user-role-badge user">Shopper</span>
                            </div>
                            <button onClick={handleLogout} className="nav-link logout-btn">
                                <span className="link-icon">🚪</span>
                                <span>Logout</span>
                            </button>
                        </>
                    ) : null}
                </div>
            </div>
        </nav>
    );
}

export default Navigation;
