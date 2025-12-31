import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

function ShopPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [purchaseSuccess, setPurchaseSuccess] = useState('');
    const [purchasingProduct, setPurchasingProduct] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    const { user } = useAuth();
    const API_URL = 'http://localhost:5000/api';

    useEffect(() => {
        fetchProducts();
    }, []);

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

    const handlePurchase = async (productId, productName) => {
        const quantity = 1; // Default to 1, can be made dynamic later

        try {
            setPurchasingProduct(productId);
            const response = await fetch(`${API_URL}/product/purchase`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({ productId, quantity }),
            });

            const result = await response.json();

            if (result.success) {
                setPurchaseSuccess(`✓ Successfully purchased ${productName}!`);
                setTimeout(() => setPurchaseSuccess(''), 3000);
                // Refresh products to update stock status
                fetchProducts();
            } else {
                setError(result.message);
                setTimeout(() => setError(null), 3000);
            }
        } catch (err) {
            setError('Error processing purchase: ' + err.message);
        } finally {
            setPurchasingProduct(null);
        }
    };

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStockBadgeClass = (status) => {
        switch (status) {
            case 'In Stock':
                return 'stock-badge stock-in';
            case 'Low Stock':
                return 'stock-badge stock-low';
            case 'Out of Stock':
                return 'stock-badge stock-out';
            default:
                return 'stock-badge';
        }
    };

    return (
        <div className="page-container shop-page">
            <div className="page-header">
                <div>
                    <h1>🛍️ Shop Products</h1>
                    <p className="page-subtitle">Welcome {user?.name}! Browse and purchase products</p>
                </div>

                <div className="search-container">
                    <input
                        type="text"
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>
            </div>

            {purchaseSuccess && (
                <div className="success-message">
                    {purchaseSuccess}
                </div>
            )}

            {error && (
                <div className="error-message">
                    ⚠️ {error}
                </div>
            )}

            {loading ? (
                <div className="loading">Loading products...</div>
            ) : (
                <div className="shop-grid">
                    {filteredProducts.length === 0 ? (
                        <p className="no-products">No products found</p>
                    ) : (
                        filteredProducts.map((product) => (
                            <div key={product._id} className="shop-card">
                                <div className="shop-card-header">
                                    <div className="product-icon">📦</div>
                                    <span className={getStockBadgeClass(product.stockStatus)}>
                                        {product.stockStatus}
                                    </span>
                                </div>

                                <div className="shop-card-body">
                                    <h3>{product.name}</h3>
                                    <p className="product-category">{product.category}</p>
                                    <p className="product-price">₹ {product.price.toFixed(2)}</p>
                                </div>

                                <div className="shop-card-footer">
                                    <button
                                        onClick={() => handlePurchase(product._id, product.name)}
                                        disabled={
                                            product.stockStatus === 'Out of Stock' ||
                                            purchasingProduct === product._id
                                        }
                                        className={`btn-purchase ${product.stockStatus === 'Out of Stock' ? 'btn-disabled' : ''
                                            }`}
                                    >
                                        {purchasingProduct === product._id
                                            ? '⏳ Purchasing...'
                                            : product.stockStatus === 'Out of Stock'
                                                ? '❌ Out of Stock'
                                                : '🛒 Buy Now'}
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}

export default ShopPage;
