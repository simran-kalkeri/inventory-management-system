import { useState, useEffect } from 'react';

function ProductCard({ product, onUpdateQuantity, onEditProduct, onDeleteProduct }) {
    const [quantity, setQuantity] = useState(product.quantity);
    const [isUpdating, setIsUpdating] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    // Edit form state
    const [editData, setEditData] = useState({
        name: product.name,
        category: product.category,
        price: product.price,
        quantity: product.quantity
    });

    // Fix: Sync local quantity when product prop changes
    useEffect(() => {
        setQuantity(product.quantity);
        setEditData({
            name: product.name,
            category: product.category,
            price: product.price,
            quantity: product.quantity
        });
    }, [product]);

    const handleUpdateQuantityInternal = async () => {
        if (quantity < 0) {
            alert('Quantity cannot be negative');
            return;
        }

        setIsUpdating(true);
        const result = await onUpdateQuantity(product._id, quantity);
        setIsUpdating(false);

        if (!result.success) {
            alert(result.message);
            setQuantity(product.quantity);
        }
    };

    const handleDeleteClick = async () => {
        if (window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
            setIsUpdating(true);
            const result = await onDeleteProduct(product._id);
            setIsUpdating(false);
            if (!result.success) {
                alert(result.message);
            }
        }
    };

    const handleEditSave = async () => {
        setIsUpdating(true);
        const result = await onEditProduct(product._id, editData);
        setIsUpdating(false);
        if (result.success) {
            setIsEditing(false);
        } else {
            alert(result.message);
        }
    };

    const getStockStatusClass = () => {
        if (product.quantity === 0) return 'out-of-stock';
        if (product.quantity < 10) return 'low-stock';
        return 'in-stock';
    };

    if (isEditing) {
        return (
            <div className="product-card editing">
                <div className="product-header">
                    <input
                        className="edit-input name"
                        value={editData.name}
                        onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                    />
                </div>
                <div className="product-details">
                    <div className="detail-row">
                        <span className="label">Category:</span>
                        <input
                            className="edit-input"
                            value={editData.category}
                            onChange={(e) => setEditData({ ...editData, category: e.target.value })}
                        />
                    </div>
                    <div className="detail-row">
                        <span className="label">Price:</span>
                        <input
                            type="number"
                            className="edit-input"
                            value={editData.price}
                            onChange={(e) => setEditData({ ...editData, price: parseFloat(e.target.value) || 0 })}
                        />
                    </div>
                    <div className="detail-row">
                        <span className="label">Stock:</span>
                        <input
                            type="number"
                            className="edit-input"
                            value={editData.quantity}
                            onChange={(e) => setEditData({ ...editData, quantity: parseInt(e.target.value) || 0 })}
                        />
                    </div>
                </div>
                <div className="card-actions">
                    <button onClick={handleEditSave} disabled={isUpdating} className="btn-save">Save</button>
                    <button onClick={() => setIsEditing(false)} disabled={isUpdating} className="btn-cancel">Cancel</button>
                </div>
            </div>
        );
    }

    return (
        <div className="product-card">
            <div className="product-header">
                <h3>{product.name}</h3>
                <span className={`stock-badge ${getStockStatusClass()}`}>
                    {product.stockStatus}
                </span>
            </div>

            <div className="product-details">
                <div className="detail-row">
                    <span className="label">Category:</span>
                    <span className="value">{product.category}</span>
                </div>
                <div className="detail-row">
                    <span className="label">Price:</span>
                    <span className="value price">₹{product.price.toFixed(2)}</span>
                </div>
                <div className="detail-row">
                    <span className="label">Current Stock:</span>
                    <span className="value stock">{product.quantity} units</span>
                </div>
            </div>

            <div className="update-section">
                <label htmlFor={`qty-${product._id}`}>Quick Update Quantity:</label>
                <div className="update-controls">
                    <input
                        id={`qty-${product._id}`}
                        type="number"
                        min="0"
                        value={quantity}
                        onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                        disabled={isUpdating}
                    />
                    <button
                        onClick={handleUpdateQuantityInternal}
                        disabled={isUpdating || quantity === product.quantity}
                        className="btn-update"
                    >
                        {isUpdating ? '...' : 'Update'}
                    </button>
                </div>
            </div>

            <div className="card-actions">
                <button onClick={() => setIsEditing(true)} className="btn-edit-mode">Edit Info</button>
                <button onClick={handleDeleteClick} className="btn-delete" disabled={isUpdating}>Delete</button>
            </div>

            <div className="product-footer">
                <small>ID: {product._id}</small>
            </div>
        </div>
    );
}

export default ProductCard;
