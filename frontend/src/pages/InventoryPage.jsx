import { useState, useEffect } from 'react';
import ProductList from '../components/ProductList';

function InventoryPage({ products, onUpdateQuantity, onEditProduct, onDeleteProduct, loading, error }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredProducts, setFilteredProducts] = useState(products);

    useEffect(() => {
        setFilteredProducts(
            products.filter(product =>
                product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.category.toLowerCase().includes(searchTerm.toLowerCase())
            )
        );
    }, [searchTerm, products]);

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1>📦 Product Inventory</h1>
                    <p className="page-subtitle">Manage and track your products</p>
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

            {error && (
                <div className="error-message">
                    ⚠️ {error}
                </div>
            )}

            {loading ? (
                <div className="loading">Loading products...</div>
            ) : (
                <ProductList
                    products={filteredProducts}
                    onUpdateQuantity={onUpdateQuantity}
                    onEditProduct={onEditProduct}
                    onDeleteProduct={onDeleteProduct}
                />
            )}
        </div>
    );
}

export default InventoryPage;
