import mongoose from 'mongoose';
import Application from '../models/Application.js';
import { cleanApplicationInput, STATUSES, validateApplicationInput } from '../utils/validators.js';

function ensureDatabase(req, res, next) {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ success: false, message: 'Database is not connected. Configure MONGO_URI and restart the server.' });
  next();
}

export const requireDatabase = ensureDatabase;

export async function listApplications(req, res, next) {
  try {
    const { search = '', status = '', sortBy = 'applicationDate', order = 'desc' } = req.query;
    if (status && !STATUSES.includes(status)) return res.status(400).json({ success: false, message: 'Invalid status filter.' });
    const sortFields = { applicationDate: 'applicationDate', company: 'company', deadline: 'deadline' };
    if (!sortFields[sortBy]) return res.status(400).json({ success: false, message: 'Invalid sort field.' });
    if (!['asc', 'desc'].includes(order)) return res.status(400).json({ success: false, message: 'Sort order must be asc or desc.' });
    const filter = {};
    if (search.trim()) filter.company = { $regex: search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    if (status) filter.status = status;
    const applications = await Application.find(filter).sort({ [sortFields[sortBy]]: order === 'asc' ? 1 : -1, createdAt: -1 }).lean();
    res.json({ success: true, data: applications });
  } catch (error) { next(error); }
}

export async function getApplicationStats(_req, res, next) {
  try {
    const rows = await Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
    const counts = Object.fromEntries(STATUSES.map(status => [status, 0]));
    for (const row of rows) counts[row._id] = row.count;
    res.json({ success: true, data: { total: Object.values(counts).reduce((sum, value) => sum + value, 0), counts } });
  } catch (error) { next(error); }
}

export async function getApplication(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid application ID.' });
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });
    res.json({ success: true, data: application });
  } catch (error) { next(error); }
}

export async function createApplication(req, res, next) {
  try {
    const errors = validateApplicationInput(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ success: false, message: 'Please correct the highlighted fields.', errors });
    const application = await Application.create(cleanApplicationInput(req.body));
    res.status(201).json({ success: true, message: 'Application created.', data: application });
  } catch (error) { next(error); }
}

export async function updateApplication(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid application ID.' });
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body) || Object.keys(req.body).length === 0) return res.status(400).json({ success: false, message: 'Provide at least one application field to update.' });
    const errors = validateApplicationInput(req.body, { partial: true });
    if (Object.keys(errors).length) return res.status(400).json({ success: false, message: 'Please correct the highlighted fields.', errors });
    const current = await Application.findById(req.params.id);
    if (!current) return res.status(404).json({ success: false, message: 'Application not found.' });
    const allowedFields = ['company', 'role', 'status', 'applicationDate', 'jobLink', 'deadline', 'interviewDate', 'followUpDate', 'notes'];
    const merged = { ...Object.fromEntries(allowedFields.map(field => [field, current[field]])), ...cleanApplicationInput(req.body) };
    const mergedErrors = validateApplicationInput(merged);
    if (Object.keys(mergedErrors).length) return res.status(400).json({ success: false, message: 'Please correct the highlighted fields.', errors: mergedErrors });
    const application = await Application.findByIdAndUpdate(req.params.id, cleanApplicationInput(req.body), { new: true, runValidators: true });
    res.json({ success: true, message: 'Application updated.', data: application });
  } catch (error) { next(error); }
}

export async function deleteApplication(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid application ID.' });
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });
    res.json({ success: true, message: 'Application deleted.' });
  } catch (error) { next(error); }
}
