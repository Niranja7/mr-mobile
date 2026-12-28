import React from 'react';
import { Award, ShieldCheck, Smartphone, Users, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export const AboutPage: React.FC = () => (
  <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 space-y-12">
    {/* Hero */}
    <div className="rounded-[32px] bg-[#171717] text-white p-8 sm:p-14 text-center relative overflow-hidden">
      <div className="pointer-events-none absolute -top-20 right-10 h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgba(255,90,31,0.25),transparent)]" />
      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1 text-xs font-bold text-[#FF5A1F]">
        <Smartphone className="h-3.5 w-3.5" /> Mr Mobiles
      </span>
      <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight">
        Technology made simple, authentic & accessible.
      </h1>
      <p className="mt-4 max-w-2xl mx-auto text-sm sm:text-base text-white/75 leading-relaxed">
        We are passionate about bringing the latest flagship smartphones, genuine accessories, and
        wearable technology directly to customers with honest pricing and dependable service.
      </p>
    </div>

    {/* Values */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[
        { icon: ShieldCheck, title: '100% Authentic', desc: 'Sealed-box units with official manufacturer warranty.' },
        { icon: Zap, title: 'Fast Fulfillment', desc: 'Rapid dispatch with live tracking on every order.' },
        { icon: Award, title: 'Best Value', desc: 'Competitive pricing, coupons & festive launch deals.' },
        { icon: Users, title: 'Customer First', desc: 'Dedicated guidance before and after your purchase.' },
      ].map(({ icon: Icon, title, desc }) => (
        <div key={title} className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
          <div className="h-11 w-11 rounded-2xl bg-[#FF5A1F]/10 text-[#FF5A1F] flex items-center justify-center mb-4">
            <Icon className="h-5 w-5" />
          </div>
          <h3 className="text-base font-bold text-[#171717]">{title}</h3>
          <p className="mt-1.5 text-sm text-[#858585] leading-relaxed">{desc}</p>
        </div>
      ))}
    </div>

    {/* CTA */}
    <div className="rounded-3xl border border-[#EAEAEA] bg-white p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div>
        <h2 className="text-xl font-extrabold text-[#171717]">Ready to upgrade your device?</h2>
        <p className="text-sm text-[#858585] mt-1">
          Browse Apple, Samsung, OnePlus, Xiaomi, Vivo, Oppo & Realme today.
        </p>
      </div>
      <div className="flex gap-3">
        <Link to="/contact">
          <Button variant="outline">Contact Us</Button>
        </Link>
        <Link to="/products">
          <Button>Explore Store</Button>
        </Link>
      </div>
    </div>
  </div>
);
