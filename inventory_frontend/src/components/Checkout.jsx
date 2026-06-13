import { useState } from 'react';
import API from '/src/api.js'; // Import our centralized client wrapper

export default function Checkout() {
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [notes, setNotes] = useState('');
  
  // A sample cart array mirroring your nested serialization layout
  const [cart, setCart] = useState([
    { product: 1, quantity: 2 }, // Assuming Product ID 1 exists
    { product: 3, quantity: 1 }  // Assuming Product ID 3 exists
  ]);

  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    // Construct the payload structure matching your exact Markdown matrix rules
    const payload = {
      payment_method: paymentMethod,
      notes: notes,
      items: cart
    };

    try {
      // POST directly to your new sales endpoint configuration
      const response = await API.post('/sales/sales/', payload);
      
      setMessage(`Success! Sale #${response.data.id} created. Total: $${response.data.total_amount}`);
      setNotes(''); // Clear input forms on success
    } catch (error) {
      console.error("Checkout failed:", error);
      const serverError = error.response?.data;
      
      // Captures your Django serializer field validation errors cleanly
      if (serverError && typeof serverError === 'object') {
        setMessage(`Error: ${JSON.stringify(serverError)}`);
      } else {
        setMessage("Checkout failed. Check network or permissions.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '500px' }}>
      <h2>Cashier POS Checkout</h2>
      
      <form onSubmit={handleCheckout}>
        <label style={{ display: 'block', marginBottom: '10px' }}>
          Payment Method:
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} style={{ width: '100%', padding: '8px' }}>
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="transfer">Transfer</option>
          </select>
        </label>

        <label style={{ display: 'block', marginBottom: '10px' }}>
          Transaction Notes:
          <textarea 
            value={notes} 
            onChange={(e) => setNotes(e.target.value)} 
            placeholder="E.g., Customer requested standard email receipt format."
            style={{ width: '100%', padding: '8px', minHeight: '60px' }}
          />
        </label>

        <button type="submit" disabled={isLoading} style={{ padding: '10px 20px', cursor: 'pointer' }}>
          {isLoading ? 'Processing Transaction...' : 'Complete Checkout'}
        </button>
      </form>

      {message && <p style={{ marginTop: '15px', fontWeight: 'bold' }}>{message}</p>}
    </div>
  );
}
