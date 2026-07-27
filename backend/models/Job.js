const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema(
  {
    startup: { type: mongoose.Schema.Types.ObjectId, ref: 'Startup', required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    location: { type: String, default: '' },
    remotePolicy: { type: String, enum: ['remote', 'hybrid', 'onsite'], default: 'hybrid' },
    employmentType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship'],
      default: 'full-time',
    },
    salaryMin: { type: Number },
    salaryMax: { type: Number },
    equityMin: { type: Number },
    equityMax: { type: Number },
    tags: [{ type: String }],
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    applicantCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

JobSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Job', JobSchema);
