import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../lib/api';
import { wishlistService } from '../services';

export const useWishlist = () => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const wishlistQuery = useQuery({
    queryKey: ['wishlist'],
    queryFn: wishlistService.get,
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
  });

  const toggleMutation = useMutation({
    mutationFn: wishlistService.toggle,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      showToast(res.message, res.data.added ? 'success' : 'info');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const productIds = wishlistQuery.data?.productIds || [];

  const isWishlisted = (productId: string) => productIds.includes(productId);

  const toggleWishlist = (productId: string) => {
    if (!isAuthenticated) {
      showToast('Please log in to save items to your wishlist.', 'info');
      navigate('/login');
      return;
    }
    toggleMutation.mutate(productId);
  };

  return {
    products: wishlistQuery.data?.products || [],
    productIds,
    count: productIds.length,
    isLoading: wishlistQuery.isLoading,
    isWishlisted,
    toggleWishlist,
    isToggling: toggleMutation.isPending,
  };
};
