import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { DEFAULT_HERO, heroService } from '../../services/hero';

export const HeroBanner: React.FC = () => {
  const { isAdmin } = useAuth();
  const { data: hero = DEFAULT_HERO } = useQuery({ queryKey: ['hero'], queryFn: heroService.get });

  return (
  <section className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-4 sm:pt-6">
      {isAdmin && (
        <Link
          to="/admin/banner"
          className="absolute right-4 top-4 z-20 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#171717] shadow-lg"
        >
          ✏️ Edit banner
        </Link>
      )}
    <div className="relative overflow-hidden rounded-[28px] sm:rounded-[32px] bg-[#171717] text-white">
      {/* Subtle Accent Gradients */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(255,90,31,0.30),transparent)]" />
      <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgba(255,90,31,0.15),transparent)]" />

      <div className="relative grid grid-cols-1 lg:grid-cols-12 items-center gap-6 p-6 sm:p-10 lg:p-12">
        <div className="lg:col-span-7 z-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FF5A1F]"
          >
            <Sparkles className="h-3.5 w-3.5" /> {hero.badge}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.06 }}
            className="mt-4 text-[30px] sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.05]"
          >
            {hero.title}{' '}
            <span className="text-[#FF5A1F]">{hero.highlight}</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.12 }}
            className="mt-3 sm:mt-4 max-w-lg text-sm sm:text-base text-white/75 leading-relaxed"
          >
            {hero.description}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.18 }}
            className="mt-6 flex flex-wrap items-center gap-3"
          >
            <Link
              to="/products"
              className="inline-flex h-12 items-center gap-2 rounded-2xl bg-[#FF5A1F] px-6 text-sm font-bold text-white shadow-lg shadow-[#FF5A1F]/25 hover:bg-[#E84D15] transition-all"
            >
              Shop Now <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/products?hotDeal=true"
              className="inline-flex h-12 items-center gap-2 rounded-2xl bg-white/10 border border-white/15 px-5 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
            >
              <Zap className="h-4 w-4 text-[#FF5A1F]" /> Hot Deals
            </Link>
          </motion.div>

          {/* Mini Trust Stats */}
          <div className="mt-7 grid grid-cols-3 gap-4 max-w-md border-t border-white/10 pt-5">
            {[
              { value: '100%', label: 'Genuine Seal' },
              { value: '24h', label: 'Fast Dispatch' },
              { value: '₹500', label: 'First Order Off' },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-base sm:text-lg font-extrabold text-white">{s.value}</p>
                <p className="text-[11px] text-white/55">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Visual Showcase */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="lg:col-span-5 relative flex items-center justify-center"
        >
          <div className="relative w-full max-w-[340px] lg:max-w-none aspect-[4/3] sm:aspect-square">
            <img
              src={hero.image}
              alt="Flagship Smartphone Showcase"
              className="h-full w-full object-cover mix-blend-lighten"
              style={{
                // Fade all four edges so the photo melts into the banner
                maskImage:
                  'linear-gradient(to right, transparent, #000 18%, #000 82%, transparent), linear-gradient(to bottom, transparent, #000 15%, #000 70%, transparent)',
                maskComposite: 'intersect',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent, #000 18%, #000 82%, transparent), linear-gradient(to bottom, transparent, #000 15%, #000 70%, transparent)',
                WebkitMaskComposite: 'source-in',
              }}
            />
            <div className="absolute bottom-6 left-6 right-6 rounded-2xl bg-[#171717]/85 border border-white/15 px-4 py-3 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#FF5A1F]">
                  Featured Flagship
                </p>
                <p className="text-xs sm:text-sm font-bold text-white">{hero.featuredName}</p>
              </div>
              <Link
                to={hero.featuredLink}
                className="rounded-xl bg-white px-3 py-1.5 text-[11px] font-bold text-[#171717] hover:bg-[#FF5A1F] hover:text-white transition-colors"
              >
                Explore
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  </section>
  );
};
