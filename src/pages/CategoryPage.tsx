import React from 'react';
import { useParams } from 'react-router-dom';
import { ProductsPage } from './ProductsPage';

export const CategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  return <ProductsPage forcedCategorySlug={slug} />;
};
