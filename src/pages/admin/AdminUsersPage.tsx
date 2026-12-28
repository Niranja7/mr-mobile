import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { adminService } from '../../services';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../lib/api';
import { formatDate } from '../../lib/format';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';

export const AdminUsersPage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');

  const usersQuery = useQuery({
    queryKey: ['admin', 'users', search],
    queryFn: () => adminService.users(search || undefined),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { role?: 'customer' | 'admin'; isActive?: boolean } }) =>
      adminService.updateUser(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      showToast('User updated', 'success');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#171717]">Users</h2>
        <p className="text-sm text-[#858585]">Manage customer accounts and admin permissions</p>
      </div>

      <div className="max-w-md">
        <Input
          placeholder="Search name, email, or phone..."
          leftIcon={<Search className="h-4 w-4" />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="rounded-3xl border border-[#EAEAEA] bg-white overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[640px]">
          <thead>
            <tr className="border-b border-[#EAEAEA] text-xs uppercase text-[#858585]">
              <th className="p-4 font-bold">User</th>
              <th className="p-4 font-bold">Phone</th>
              <th className="p-4 font-bold">Role</th>
              <th className="p-4 font-bold">Status</th>
              <th className="p-4 font-bold">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAEAEA]">
            {usersQuery.data?.map((u) => (
              <tr key={u._id} className="hover:bg-[#F7F7F7]/60">
                <td className="p-4">
                  <p className="font-bold text-[#171717]">{u.name}</p>
                  <p className="text-xs text-[#858585]">{u.email}</p>
                </td>
                <td className="p-4 text-[#171717]">{u.phone}</td>
                <td className="p-4">
                  <select
                    value={u.role}
                    onChange={(e) =>
                      updateMutation.mutate({
                        id: u._id,
                        payload: { role: e.target.value as 'customer' | 'admin' },
                      })
                    }
                    className="h-8 rounded-lg border border-[#EAEAEA] bg-white px-2 text-xs font-bold"
                  >
                    <option value="customer">Customer</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="p-4">
                  <button
                    onClick={() =>
                      updateMutation.mutate({
                        id: u._id,
                        payload: { isActive: !u.isActive },
                      })
                    }
                  >
                    <Badge variant={u.isActive ? 'success' : 'danger'}>
                      {u.isActive ? 'Active' : 'Suspended'}
                    </Badge>
                  </button>
                </td>
                <td className="p-4 text-xs text-[#858585]">{formatDate(u.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
