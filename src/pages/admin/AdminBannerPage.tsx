import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { DEFAULT_HERO, Hero, heroService } from '../../services/hero';
import { productService, uploadService } from '../../services';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../lib/api';
import { Button } from '../../components/ui/Button';

const FIELDS: { key: keyof Hero; label: string }[] = [
  { key: 'badge', label: 'Top badge' },
  { key: 'title', label: 'Heading (white)' },
  { key: 'highlight', label: 'Heading (orange)' },
  { key: 'description', label: 'Description' },
  { key: 'image', label: 'Image URL' },
  { key: 'featuredName', label: 'Featured product name' },
  { key: 'featuredLink', label: 'Explore button link' },
  { key: 'dealTitle', label: 'Mobile Hot Deals: title' },
  { key: 'dealSubtitle', label: 'Mobile Hot Deals: subtitle' },
  { key: 'dealImage', label: 'Mobile Hot Deals: image URL (empty = first hot deal product)' },
];

const box = 'mt-1 w-full rounded-xl border border-[#EAEAEA] bg-white px-3 py-2.5 text-sm';

export const AdminBannerPage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<Hero>(DEFAULT_HERO);
  const [uploading, setUploading] = useState(false);

  const hero = useQuery({ queryKey: ['hero'], queryFn: heroService.get });
  const products = useQuery({
    queryKey: ['admin', 'products', 'banner'],
    queryFn: () => productService.list({ limit: 60 }),
  });

  useEffect(() => {
    if (hero.data) setForm(hero.data);
  }, [hero.data]);

  const save = useMutation({
    mutationFn: heroService.save,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hero'] });
      showToast('Banner updated!', 'success');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const upload = async (e: React.ChangeEvent<HTMLInputElement>, key: 'image' | 'dealImage') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const [img] = await uploadService.uploadImages([file], 'banners');
      setForm((f) => ({ ...f, [key]: img.url }));
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setUploading(false);
    }
  };

  const pick = (slug: string) => {
    const p = products.data?.products.find((x) => x.slug === slug);
    if (p) setForm((f) => ({ ...f, featuredName: p.name, featuredLink: `/products/${p.slug}` }));
  };

  return (
    <form
      className="max-w-2xl space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(form);
      }}
    >
      <h2 className="text-2xl font-extrabold text-[#171717]">Home Banner</h2>

      <div className="flex items-center gap-4 rounded-2xl border border-[#EAEAEA] bg-white p-4">
        <img src={form.image} alt="Banner preview" className="h-32 w-32 rounded-xl object-cover bg-[#F7F7F7]" />
        <label className="cursor-pointer rounded-xl bg-[#FF5A1F] px-4 py-2.5 text-sm font-bold text-white">
          {uploading ? 'Uploading...' : 'Edit image'}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={uploading}
            onChange={(e) => upload(e, 'image')}
          />
        </label>
      </div>

      <label className="block text-xs font-semibold">
        Pick featured product
        <select className={box} value="" onChange={(e) => pick(e.target.value)}>
          <option value="">Select product</option>
          {products.data?.products.map((p) => (
            <option key={p._id} value={p.slug}>{p.name}</option>
          ))}
        </select>
      </label>

      {FIELDS.map(({ key, label }) => (
        <label key={key} className="block text-xs font-semibold">
          {label}
          <input
            required={key !== 'dealImage'}
            className={box}
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          />
        </label>
      ))}

      <label className="block text-xs font-semibold">
        Upload Hot Deals image (transparent PNG looks best)
        <input type="file" accept="image/*" className={box} onChange={(e) => upload(e, 'dealImage')} />
      </label>
      {form.dealImage && (
        <img src={form.dealImage} alt="Hot Deals preview" className="h-48 w-48 rounded-2xl object-contain bg-white" />
      )}

      <Button type="submit" disabled={uploading || save.isPending || !hero.data}>
        {uploading ? 'Uploading...' : 'Save Banner'}
      </Button>
    </form>
  );
};
