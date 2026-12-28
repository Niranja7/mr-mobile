import React, { useState } from 'react';
import { Mail, MapPin, Phone, Send, Clock } from 'lucide-react';
import { contactService } from '../services';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export const ContactPage: React.FC = () => {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await contactService.submit(form);
      showToast(res.message, 'success');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12">
      <div className="text-center max-w-xl mx-auto mb-10">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#171717]">Contact Us</h1>
        <p className="mt-2 text-sm text-[#858585]">
          Have a question about an order, product availability, or warranty? We&apos;re happy to help.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          {[
            { icon: MapPin, title: 'Visit Our Store', value: '124 Tech Plaza, Main Commercial Street, Bengaluru 560001' },
            { icon: Phone, title: 'Phone Support', value: '+91 98765 43210' },
            { icon: Mail, title: 'Email', value: 'support@mrmobiles.com' },
            { icon: Clock, title: 'Hours', value: 'Mon – Sun: 10:00 AM – 9:00 PM IST' },
          ].map(({ icon: Icon, title, value }) => (
            <div key={title} className="rounded-3xl border border-[#EAEAEA] bg-white p-5 flex items-start gap-4">
              <div className="h-11 w-11 rounded-2xl bg-[#FF5A1F]/10 text-[#FF5A1F] flex items-center justify-center shrink-0">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#171717]">{title}</h3>
                <p className="text-sm text-[#858585] mt-0.5">{value}</p>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8 space-y-4"
        >
          <h2 className="text-lg font-extrabold text-[#171717]">Send us a message</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              label="Email Address"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Phone (Optional)"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <Input
              label="Subject"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#171717] mb-1.5">Message</label>
            <textarea
              rows={5}
              required
              minLength={10}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Tell us how we can assist you..."
              className="w-full rounded-xl border border-[#EAEAEA] p-3.5 text-sm text-[#171717] placeholder:text-[#858585] focus:border-[#FF5A1F] focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/15"
            />
          </div>
          <Button type="submit" size="lg" isLoading={submitting}>
            <Send className="h-4 w-4" /> Send Message
          </Button>
        </form>
      </div>
    </div>
  );
};
