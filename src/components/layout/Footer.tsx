import React from 'react';
import { Mail, MapPin, Phone, ShieldCheck, Truck, RefreshCw, Headphones } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';

export const Footer: React.FC = () => (
  <footer className="bg-[#171717] text-white mt-16 pb-20 lg:pb-0">
    {/* Trust Bar */}
    <div className="border-b border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: ShieldCheck, title: '100% Genuine', desc: 'Official brand warranty' },
          { icon: Truck, title: 'Express Delivery', desc: 'Free over ₹999 nationwide' },
          { icon: RefreshCw, title: 'Easy Replacement', desc: '7-day hassle-free policy' },
          { icon: Headphones, title: 'Expert Support', desc: 'Dedicated mobile care' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-[#FF5A1F] shrink-0">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">{title}</p>
              <p className="text-xs text-white/60">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Main Footer Grid */}
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
      <div>
        <Logo dark />
        <p className="mt-4 text-sm text-white/65 leading-relaxed max-w-xs">
          Mr Mobiles is your trusted destination for flagship smartphones, authentic accessories,
          smartwatches, and audio gear at unbeatable prices.
        </p>
        <div className="mt-5 flex items-center gap-3">
          {['IG', 'FB', 'YT', 'X'].map((social) => (
            <a
              key={social}
              href="#social"
              onClick={(e) => e.preventDefault()}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-xs font-bold text-white/80 hover:bg-[#FF5A1F] hover:text-white transition-colors"
              aria-label={social}
            >
              {social}
            </a>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Shop</h4>
        <ul className="space-y-2.5 text-sm text-white/65">
          <li><Link to="/category/smartphones" className="hover:text-[#FF5A1F] transition-colors">All Smartphones</Link></li>
          <li><Link to="/category/iphone" className="hover:text-[#FF5A1F] transition-colors">Apple iPhone</Link></li>
          <li><Link to="/category/samsung" className="hover:text-[#FF5A1F] transition-colors">Samsung Galaxy</Link></li>
          <li><Link to="/category/oneplus" className="hover:text-[#FF5A1F] transition-colors">OnePlus</Link></li>
          <li><Link to="/category/earbuds" className="hover:text-[#FF5A1F] transition-colors">Earbuds & Audio</Link></li>
          <li><Link to="/category/smart-watches" className="hover:text-[#FF5A1F] transition-colors">Smart Watches</Link></li>
        </ul>
      </div>

      <div>
        <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Customer Service</h4>
        <ul className="space-y-2.5 text-sm text-white/65">
          <li><Link to="/about" className="hover:text-[#FF5A1F] transition-colors">About Us</Link></li>
          <li><Link to="/contact" className="hover:text-[#FF5A1F] transition-colors">Contact Us</Link></li>
          <li><Link to="/account/orders" className="hover:text-[#FF5A1F] transition-colors">Track Your Order</Link></li>
          <li><Link to="/account" className="hover:text-[#FF5A1F] transition-colors">My Account</Link></li>
          <li><span className="text-white/50">Privacy & Warranty Policy</span></li>
          <li><span className="text-white/50">Terms & Returns</span></li>
        </ul>
      </div>

      <div>
        <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Contact Store</h4>
        <ul className="space-y-3 text-sm text-white/65">
          <li className="flex items-start gap-2.5">
            <MapPin className="h-4 w-4 text-[#FF5A1F] shrink-0 mt-0.5" />
            <span>124 Tech Plaza, Main Commercial Street, Bengaluru, Karnataka 560001</span>
          </li>
          <li className="flex items-center gap-2.5">
            <Phone className="h-4 w-4 text-[#FF5A1F] shrink-0" />
            <span>+91 98765 43210</span>
          </li>
          <li className="flex items-center gap-2.5">
            <Mail className="h-4 w-4 text-[#FF5A1F] shrink-0" />
            <span>support@mrmobiles.com</span>
          </li>
        </ul>
      </div>
    </div>

    <div className="border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/50">
        <p>© {new Date().getFullYear()} Mr Mobiles. All rights reserved.</p>
        <p>Payments secured by Razorpay · Cash on Delivery available</p>
      </div>
    </div>
  </footer>
);
