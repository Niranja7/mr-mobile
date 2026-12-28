import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../lib/api';
import { cartService } from '../services';

export const useCart = () => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const cartQuery = useQuery({
    queryKey: ['cart'],
    queryFn: cartService.get,
    enabled: isAuthenticated,
    staleTime: 30 * 1000,
  });

  const addMutation = useMutation({
    mutationFn: cartService.addItem,
    onSuccess: (res) => {
      queryClient.setQueryData(['cart'], res.data);
      showToast(res.message || 'Added to cart', 'success');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      cartService.updateItem(itemId, quantity),
    onSuccess: (data) => queryClient.setQueryData(['cart'], data),
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const removeMutation = useMutation({
    mutationFn: cartService.removeItem,
    onSuccess: (data) => {
      queryClient.setQueryData(['cart'], data);
      showToast('Removed from cart', 'info');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const applyCouponMutation = useMutation({
    mutationFn: cartService.applyCoupon,
    onSuccess: (res) => {
      queryClient.setQueryData(['cart'], res.data);
      showToast(res.message || 'Coupon applied!', 'success');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const removeCouponMutation = useMutation({
    mutationFn: cartService.removeCoupon,
    onSuccess: (data) => {
      queryClient.setQueryData(['cart'], data);
      showToast('Coupon removed', 'info');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const addToCart = (payload: {
    productId: string;
    quantity?: number;
    variant?: { sku?: string; color?: string; colorHex?: string; storage?: string };
  }) => {
    if (!isAuthenticated) {
      showToast('Please log in to add items to your cart.', 'info');
      navigate('/login');
      return;
    }
    return addMutation.mutateAsync(payload);
  };

  return {
    cart: cartQuery.data || {
      items: [],
      itemCount: 0,
      subtotal: 0,
      discount: 0,
      couponCode: '',
      shippingCost: 0,
      total: 0,
    },
    isLoading: cartQuery.isLoading,
    addToCart,
    isAdding: addMutation.isPending,
    updateItem: updateMutation.mutate,
    isUpdating: updateMutation.isPending,
    removeItem: removeMutation.mutate,
    applyCoupon: applyCouponMutation.mutateAsync,
    isApplyingCoupon: applyCouponMutation.isPending,
    removeCoupon: removeCouponMutation.mutate,
  };
};
