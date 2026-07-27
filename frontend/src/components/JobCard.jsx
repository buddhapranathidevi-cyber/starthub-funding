import React from 'react';
import { Link } from 'react-router-dom';

const JobCard = ({ job }) => (
  <Link
    to={`/jobs/${job._id}`}
    className="group card-hairline rounded-card p-5 bg-surface hover:bg-surface2 transition-colors flex flex-col gap-2"
  >
    <div className="flex items-center justify-between">
      <h3 className="font-display text-lg group-hover:text-gold transition-colors">{job.title}</h3>
      <span className="text-[10px] uppercase tracking-wider font-mono text-muted border border-paper/20 rounded-full px-2 py-0.5">
        {job.remotePolicy}
      </span>
    </div>
    <p className="text-sm text-muted">{job.startup?.name}</p>
    <div className="flex flex-wrap gap-1.5 mt-1">
      {(job.tags || []).slice(0, 4).map((tag) => (
        <span key={tag} className="text-[11px] px-2 py-0.5 rounded-full bg-ink text-muted card-hairline">
          {tag}
        </span>
      ))}
    </div>
    <div className="text-xs font-mono text-muted pt-3 mt-auto border-t border-paper/10">
      {job.salaryMin && job.salaryMax
        ? `$${Math.round(job.salaryMin / 1000)}K – $${Math.round(job.salaryMax / 1000)}K`
        : 'Salary not disclosed'}
    </div>
  </Link>
);

export default JobCard;
