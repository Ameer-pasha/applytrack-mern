import mongoose from 'mongoose';
import { STATUSES } from '../utils/validators.js';

const applicationSchema = new mongoose.Schema({
  company: { type: String, required: true, trim: true, maxlength: 120 },
  role: { type: String, required: true, trim: true, maxlength: 120 },
  status: { type: String, required: true, enum: STATUSES },
  applicationDate: { type: Date, required: true },
  jobLink: {
    type: String,
    trim: true,
    default: '',
    validate: {
      validator: value => {
        if (!value) return true;
        try { return ['http:', 'https:'].includes(new URL(value).protocol); }
        catch { return false; }
      },
      message: 'Job link must be a valid http or https URL.'
    }
  },
  deadline: {
    type: Date,
    default: null,
    validate: { validator(value) { return !value || !this.applicationDate || value >= this.applicationDate; }, message: 'Deadline cannot be before the application date.' }
  },
  interviewDate: { type: Date, default: null },
  followUpDate: { type: Date, default: null },
  notes: { type: String, trim: true, maxlength: 2000, default: '' }
}, { timestamps: true, collection: 'applications' });

export default mongoose.model('Application', applicationSchema);
