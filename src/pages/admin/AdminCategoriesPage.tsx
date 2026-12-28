import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { categoryService } from '../../services';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../lib/api';
import { FALLBACK_PHONE_IMAGE } from '../../lib/utils';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';

export const AdminCategoriesPage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', image: '', description: '', displayOrder: '0' });

  const categoriesQuery = useQuery({
    queryKey: ['categories', 'all'],
    queryFn: () => categoryService.list(true),
  });

  const [editing, setEditing] = useState<{ id: string; slug: string } | null>(null);
  const emptyForm = { name: '', image: '', description: '', displayOrder: '0' };
  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    setForm(emptyForm);
  };

  const createMutation = useMutation({
    mutationFn: () => {
      const payload = {
        name: form.name,
        image: form.image,
        description: form.description,
        displayOrder: Number(form.displayOrder || 0),
      };
      // Keep the old slug so existing links and filters don't break
      return editing
        ? categoryService.update(editing.id, { ...payload, slug: editing.slug })
        : categoryService.create({ ...payload, isActive: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      closeModal();
      showToast(editing ? 'Category updated!' : 'Category created!', 'success');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: categoryService.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      showToast('Category deleted', 'info');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-[#171717]">Categories</h2>
          <p className="text-sm text-[#858585]">Organize smartphone brands & accessories</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" /> Add Category
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categoriesQuery.data?.map((c) => (
          <div
            key={c._id}
            className="rounded-3xl border border-[#EAEAEA] bg-white p-4 flex items-center gap-3"
          >
            <img
              src={c.image || FALLBACK_PHONE_IMAGE}
              alt={c.name}
              className="h-14 w-14 rounded-2xl bg-[#F7F7F7] object-cover shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-[#171717] truncate">{c.name}</p>
              <p className="text-xs text-[#858585]">/{c.slug}</p>
            </div>
            <button
              onClick={() => {
                setEditing({ id: c._id, slug: c.slug });
                setForm({
                  name: c.name,
                  image: c.image || '',
                  description: c.description || '',
                  displayOrder: String(c.displayOrder ?? 0),
                });
                setModalOpen(true);
              }}
              className="h-8 w-8 rounded-lg bg-[#F7F7F7] hover:bg-[#171717] hover:text-white flex items-center justify-center transition-colors"
              aria-label="Edit category"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => {
                if (window.confirm(`Delete category "${c.name}"?`)) {
                  deleteMutation.mutate(c._id);
                }
              }}
              className="h-8 w-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white flex items-center justify-center transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={closeModal} title={editing ? 'Edit Category' : 'Create Category'}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          <Input label="Category Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." />
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input label="Display Order" type="number" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: e.target.value })} />
          <Button type="submit" fullWidth isLoading={createMutation.isPending}>
            {editing ? 'Save Changes' : 'Create Category'}
          </Button>
        </form>
      </Modal>
    </div>
  );
};
