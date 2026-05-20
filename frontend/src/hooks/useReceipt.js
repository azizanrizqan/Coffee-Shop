import { useState } from 'react';
import api from '../api/axios';

export const useReceipt = () => {
  const [loading, setLoading] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const [error, setError] = useState(null);

  const fetchReceipt = async (transactionId) => {
    setLoading(true);
    setError(null);
    setReceiptData(null);
    try {
      console.log('Fetching receipt for transaction:', transactionId);
      const response = await api.get(`/receipts/${transactionId}`);
      console.log('Receipt data received:', response.data);
      
      if (response.data && response.data.data) {
        setReceiptData(response.data.data);
        return response.data.data;
      } else {
        throw new Error('Invalid response format from API');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.response?.data?.error || err.message || 'Gagal mengambil data struk';
      setError(errorMsg);
      console.error('Receipt fetch error:', {
        message: errorMsg,
        status: err.response?.status,
        data: err.response?.data,
        error: err
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const clearReceipt = () => {
    setReceiptData(null);
    setError(null);
  };

  return {
    receiptData,
    loading,
    error,
    fetchReceipt,
    clearReceipt
  };
};
