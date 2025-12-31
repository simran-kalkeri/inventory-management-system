import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProductForm from '../components/ProductForm';

function AddProductPage({ onAddProduct }) {
    const navigate = useNavigate();
    const [successMessage, setSuccessMessage] = useState('');

    const handleAddProduct = async (productData) => {
        const result = await onAddProduct(productData);

        if (result.success) {
            setSuccessMessage('✓ Product added successfully!');
            setTimeout(() => {
                setSuccessMessage('');
                navigate('/inventory');
            }, 1500);
        }

        return result;
    };

    return (
        <div className="page-container">
            <div className="page-header centered">
                <h1>✨ Add New Product</h1>
                <p className="page-subtitle">Fill in the details to add a product to inventory</p>
            </div>

            {successMessage && (
                <div className="success-message">
                    {successMessage}
                </div>
            )}

            <div className="form-wrapper">
                <ProductForm onAddProduct={handleAddProduct} />
            </div>
        </div>
    );
}

export default AddProductPage;
