import { useState } from 'react';

function ProductForm({ onAddProduct }) {
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        price: '',
        quantity: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (!formData.name || !formData.category || !formData.price || !formData.quantity) {
            alert('All fields are required');
            return;
        }

        const price = parseFloat(formData.price);
        const quantity = parseInt(formData.quantity);

        if (price < 0) {
            alert('Price cannot be negative');
            return;
        }

        if (quantity < 0) {
            alert('Quantity cannot be negative');
            return;
        }

        setIsSubmitting(true);
        const result = await onAddProduct({
            name: formData.name,
            category: formData.category,
            price: price,
            quantity: quantity
        });
        setIsSubmitting(false);

        if (result.success) {
            // Reset form
            setFormData({
                name: '',
                category: '',
                price: '',
                quantity: ''
            });
            alert('✅ Product added successfully!');
        } else {
            alert('❌ ' + result.message);
        }
    };

    return (
        <div className="product-form-container">
            <h2>➕ Add New Product</h2>
            <form onSubmit={handleSubmit} className="product-form">
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="name">Product Name *</label>
                        <input
                            id="name"
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="e.g., Laptop"
                            disabled={isSubmitting}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="category">Category *</label>
                        <input
                            id="category"
                            type="text"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            placeholder="e.g., Electronics"
                            disabled={isSubmitting}
                            required
                        />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="price">Price (₹) *</label>
                        <input
                            id="price"
                            type="number"
                            name="price"
                            value={formData.price}
                            onChange={handleChange}
                            placeholder="0.00"
                            step="0.01"
                            min="0"
                            disabled={isSubmitting}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="quantity">Quantity *</label>
                        <input
                            id="quantity"
                            type="number"
                            name="quantity"
                            value={formData.quantity}
                            onChange={handleChange}
                            placeholder="0"
                            min="0"
                            disabled={isSubmitting}
                            required
                        />
                    </div>
                </div>

                <button type="submit" className="btn-submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Adding...' : '➕ Add Product'}
                </button>
            </form>
        </div>
    );
}

export default ProductForm;
