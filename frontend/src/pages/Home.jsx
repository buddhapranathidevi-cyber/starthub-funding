import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import FundingTicker from '../components/FundingTicker.jsx';
import StartupCard from '../components/StartupCard.jsx';
import InvestorCard from '../components/InvestorCard.jsx';

const Home = () => {
  const [startups, setStartups] = useState([]);
  const [investors, setInvestors] = useState([]);

  useEffect(() => {
    api.get('/startups?limit=3&sort=-totalRaised').then(({ data }) => setStartups(data.data));
    api.get('/investors?limit=3').then(({ data }) => setInvestors(data.data));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-5 pt-16 pb-14">
        <p className="ledger-index text-xs uppercase tracking-[0.3em] mb-4">Cap Table No. 001</p>
        <h1 className="font-display text-4xl md:text-6xl leading-[1.05] max-w-3xl">
          Where founders raise, hire, and get{' '}
          <span className="italic text-gold">found.</span>
        </h1>
        <p className="text-muted text-lg mt-6 max-w-xl">
          A single ledger of startups, the investors backing them, and the roles they're hiring
          for — updated the moment a deal closes.
        </p>
        <div className="flex flex-wrap gap-4 mt-8">
          <Link
            to="/startups"
            className="px-6 py-3 rounded-card bg-gold text-ink font-medium hover:bg-gold2 transition-colors"
          >
            Browse startups
          </Link>
          <Link
            to="/register"
            className="px-6 py-3 rounded-card border border-paper/20 hover:border-gold hover:text-gold transition-colors"
          >
            Create your profile
          </Link>
        </div>
      </section>

      {/* Funding ticker signature element */}
      <FundingTicker />

      {/* Stats strip */}
      <section className="max-w-6xl mx-auto px-5 py-14 grid grid-cols-2 md:grid-cols-4 gap-6 font-mono">
        {[
          ['01', 'Startup profiles', 'Searchable by industry & stage'],
          ['02', 'Investor ledger', 'Check size & thesis, upfront'],
          ['03', 'Live funding feed', 'Every round, logged'],
          ['04', 'Open roles', 'Filtered by remote policy'],
        ].map(([num, title, sub]) => (
          <div key={num} className="card-hairline rounded-card p-5 bg-surface">
            <span className="ledger-index text-sm">{num}</span>
            <h3 className="font-display text-lg mt-2">{title}</h3>
            <p className="text-xs text-muted mt-1">{sub}</p>
          </div>
        ))}
      </section>

      {/* Featured startups */}
      <section className="max-w-6xl mx-auto px-5 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl">Top-funded startups</h2>
          <Link to="/startups" className="text-sm text-gold hover:text-gold2">
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {startups.map((s) => (
            <StartupCard key={s._id} startup={s} />
          ))}
        </div>
      </section>

      {/* Featured investors */}
      <section className="max-w-6xl mx-auto px-5 py-10 pb-20">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl">Active investors</h2>
          <Link to="/investors" className="text-sm text-gold hover:text-gold2">
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {investors.map((i) => (
            <InvestorCard key={i._id} investor={i} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
