import ProductCard from './ProductCard';

function ProductList({ products, onUpdateQuantity, onEditProduct, onDeleteProduct }) {
    if (products.length === 0) {
        return (
            <div className="empty-state">
                <p>📭 No products in inventory</p>
                <p className="empty-subtitle">Add your first product above</p>
            </div>
        );
    }

    return (
        <div className="product-list-container">
            <h2>Product Inventory ({products.length})</h2>
            <div className="product-grid">
                {products.map((product) => (
                    <ProductCard
                        key={product._id}
                        product={product}
                        onUpdateQuantity={onUpdateQuantity}
                        onEditProduct={onEditProduct}
                        onDeleteProduct={onDeleteProduct}
                    />
                ))}
            </div>
        </div>
    );
}

export default ProductList;
