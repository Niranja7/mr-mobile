import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export const NotFoundPage: React.FC = () => (
  <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center">
    <p className="text-7xl font-extrabold text-[#FF5A1F]">404</p>
    <h1 className="mt-2 text-2xl font-extrabold text-[#171717]">Page not found</h1>
    <p className="mt-2 text-sm text-[#858585] max-w-sm">
      The page you&apos;re looking for doesn&apos;t exist or has been moved.
    </p>
    <Link to="/" className="mt-6">
      <Button>Return Home</Button>
    </Link>
  </div>
);
