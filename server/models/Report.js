const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    reportName: {
      type: String,
      required: true,
    },
    originalFileName: {
      type: String,
      required: true,
    },
    fileType: {
      type: String,
      required: true,
    },
    // Store the path so we can re-analyze without re-uploading
    filePath: {
      type: String,
      default: null,
    },
    aiAnalysis: {
      summary: [String],
      keyFindings: [
        {
          parameter: String,
          value: String,
          status: String,
        },
      ],
      severityLevel: {
        type: String,
        enum: ['Normal', 'Moderate', 'Critical', 'Unknown'],
        default: 'Unknown',
      },
      alerts: [String],
      rawResponse: String,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Report', reportSchema);
