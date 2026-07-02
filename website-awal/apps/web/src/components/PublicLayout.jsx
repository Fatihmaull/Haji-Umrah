import React from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';

const PublicLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[hsl(var(--background))]">
      <Header />
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default PublicLayout;