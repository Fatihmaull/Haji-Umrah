import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-muted/20">
      <h1 className="text-6xl font-bold text-[hsl(var(--primary))] mb-4">404</h1>
      <p className="text-xl text-muted-foreground mb-8">Halaman tidak ditemukan / Sedang dalam pengembangan</p>
      <Button onClick={() => navigate('/dashboard')} className="bg-[hsl(var(--primary))]">
        Kembali ke Dashboard
      </Button>
    </div>
  );
};

export default NotFoundPage;