import { useState } from "react";
import axios from "axios";

function App() {
  const [amount, setAmount] = useState(10);
  const backendUrl = "http://localhost:5000";

  const handlePayment = async () => {
    try {
      const response = await axios.post(`${backendUrl}/create-payment`, { amount });
      if (response.data.checkoutPageUrl) {
        window.location.href = response.data.checkoutPageUrl;
      }
    } catch (error) {
      console.error("Payment error:", error);
    }
  };

  const createOrder = async () => {
    try {
      const response = await axios.post(`http://localhost:5000/create-order`, {
        amount: amount * 100
      })

      window.location.href = response.data.checkoutPageUrl;
    } catch (error) {
      console.log("Error : ", error)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100 p-6">
      <div className="bg-white p-6 rounded-lg shadow-lg text-center w-96">
        <img src="./src/public/phonepe-logo.webp" alt="" />
        <h2 className="text-2xl font-bold mb-4">Make a Payment</h2>
        <input
          type="number"
          className="border rounded p-2 mb-4 w-full"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          min="1"
        />
        <button
          onClick={createOrder}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
        >
          Pay Now
        </button>
      </div>
    </div>
  );
}

export default App;