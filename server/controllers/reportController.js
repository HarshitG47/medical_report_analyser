const Report = require('../models/Report');
const { extractTextFromPDF } = require('../utils/pdfParser');
const { analyzeReportWithGemini } = require('../services/geminiService');
const fs = require('fs');

// @desc    Upload and analyze report
// @route   POST /api/reports/upload
// @access  Private
const uploadReport = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Please upload a file');
    }

    const { originalname, mimetype, path: filePath } = req.file;
    const reportName = req.body.reportName || originalname;

    let textContent = null;

    // Extract text if it's a PDF
    if (mimetype === 'application/pdf') {
      textContent = await extractTextFromPDF(filePath);
    }

    // Analyze with Gemini (never throws — returns fallback if quota exceeded)
    const aiAnalysis = await analyzeReportWithGemini(filePath, mimetype, textContent);

    // Save report including the file path for future re-analysis
    const report = await Report.create({
      user: req.user.id,
      reportName,
      originalFileName: originalname,
      fileType: mimetype,
      filePath,      // stored so re-analyze can find the file
      aiAnalysis,
    });

    res.status(201).json({
      _id: report._id,
      reportName: report.reportName,
      originalFileName: report.originalFileName,
      fileType: report.fileType,
      filePath: report.filePath,
      aiAnalysis: report.aiAnalysis || {
        summary: [],
        keyFindings: [],
        alerts: [],
        severityLevel: 'Unknown',
        rawResponse: '',
      },
      createdAt: report.createdAt,
      updatedAt: report.updatedAt,
    });
  } catch (error) {
    // Clean up the uploaded file on hard failure
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
};

// @desc    Re-analyze an existing report using stored file
// @route   PATCH /api/reports/:id/reanalyze
// @access  Private
const reanalyzeReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      res.status(404);
      throw new Error('Report not found');
    }

    if (report.user.toString() !== req.user.id) {
      res.status(401);
      throw new Error('User not authorized');
    }

    if (!report.filePath || !fs.existsSync(report.filePath)) {
      res.status(400);
      throw new Error(
        'Original file is no longer available on the server. Please delete this report and re-upload the file.'
      );
    }

    // Extract text for PDFs
    let textContent = null;
    if (report.fileType === 'application/pdf') {
      textContent = await extractTextFromPDF(report.filePath);
    }

    // Attempt fresh Gemini analysis
    const aiAnalysis = await analyzeReportWithGemini(
      report.filePath,
      report.fileType,
      textContent
    );

    // Check if Gemini still returned an empty fallback
    const isStillEmpty =
      !aiAnalysis ||
      (Array.isArray(aiAnalysis.summary) &&
        aiAnalysis.summary.length === 0 &&
        aiAnalysis.severityLevel === 'Unknown');

    if (isStillEmpty) {
      return res.status(503).json({
        message:
          'AI service is still unavailable (quota exceeded). Please try again later.',
        retryAfter: 60,
      });
    }

    // Persist the fresh analysis
    report.aiAnalysis = aiAnalysis;
    await report.save();

    res.status(200).json({
      _id: report._id,
      reportName: report.reportName,
      originalFileName: report.originalFileName,
      fileType: report.fileType,
      aiAnalysis: report.aiAnalysis,
      createdAt: report.createdAt,
      updatedAt: report.updatedAt,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reports for the logged-in user
// @route   GET /api/reports
// @access  Private
const getReports = async (req, res, next) => {
  try {
    const reports = await Report.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(reports);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single report
// @route   GET /api/reports/:id
// @access  Private
const getReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      res.status(404);
      throw new Error('Report not found');
    }

    if (report.user.toString() !== req.user.id) {
      res.status(401);
      throw new Error('User not authorized');
    }

    res.status(200).json(report);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete report
// @route   DELETE /api/reports/:id
// @access  Private
const deleteReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      res.status(404);
      throw new Error('Report not found');
    }

    if (report.user.toString() !== req.user.id) {
      res.status(401);
      throw new Error('User not authorized');
    }

    // Clean up the file from disk
    if (report.filePath && fs.existsSync(report.filePath)) {
      fs.unlinkSync(report.filePath);
    }

    await report.deleteOne();

    res.status(200).json({ id: req.params.id });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadReport,
  reanalyzeReport,
  getReports,
  getReport,
  deleteReport,
};
