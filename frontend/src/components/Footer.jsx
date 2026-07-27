import React from 'react';

const Footer = () => (
  <footer className="border-t border-paper/10 mt-20">
    <div className="max-w-6xl mx-auto px-5 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <span className="font-display italic text-lg text-gold">StartupHub</span>
        <span className="text-xs text-muted font-mono">— prototype build, not affiliated with any real company</span>
      </div>
      <p className="text-xs text-muted">Built with the MERN stack for demonstration purposes.</p>
    </div>
  </footer>
);

export default Footer;
