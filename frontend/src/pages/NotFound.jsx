import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="max-w-lg mx-auto px-5 py-28 text-center">
    <p className="ledger-index text-sm mb-3">Error 404</p>
    <h1 className="font-display text-3xl mb-4">This entry isn't in the ledger.</h1>
    <p className="text-muted mb-8">The page you're looking for doesn't exist or may have moved.</p>
    <Link to="/" className="px-6 py-3 rounded-card bg-gold text-ink font-medium hover:bg-gold2 transition-colors">
      Back to home
    </Link>
  </div>
);

export default NotFound;
