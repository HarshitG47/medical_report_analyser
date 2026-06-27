import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import reportService from '../services/reportService';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import Loader from '../components/common/Loader';
import { formatDate, getSeverityBadge } from '../utils/helpers';
import {
  UploadCloud, FileText, User, Activity,
  ArrowRight, Image as ImageIcon, Trash2,
} from 'lucide-react';

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadInfo, setUploadInfo] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const data = await reportService.getReports();
      setReports(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch reports:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File size exceeds 10 MB limit.');
      return;
    }

    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!allowed.includes(file.type)) {
      setUploadError('Only PDF, JPG, and PNG files are supported.');
      return;
    }

    setSelectedFile(file);
    setUploadError('');
    setUploadInfo('');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      // Simulate a change event
      const dt = new DataTransfer();
      dt.items.add(file);
      if (fileInputRef.current) fileInputRef.current.files = dt.files;
      handleFileSelect({ target: { files: [file] } });
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadError('');
    setUploadInfo('');

    try {
      const newReport = await reportService.uploadReport(selectedFile);

      if (!newReport) {
        setUploadError('No response received from server. Please try again.');
        return;
      }

      const reportId = newReport._id?.toString?.() || newReport._id;
      if (!reportId) {
        setUploadError('Report saved but ID was missing. Please refresh and try again.');
        return;
      }

      // Warn user if AI analysis fell back to empty
      if (
        !newReport.aiAnalysis ||
        (Array.isArray(newReport.aiAnalysis.summary) && newReport.aiAnalysis.summary.length === 0 &&
          newReport.aiAnalysis.severityLevel === 'Unknown')
      ) {
        setUploadInfo(
          'Report saved! However, AI analysis was unavailable (quota exceeded). ' +
          'The report has been stored — the AI section will appear empty.'
        );
      }

      setReports([newReport, ...reports]);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';

      // Small delay so user sees success info if analysis was empty
      setTimeout(() => navigate(`/report/${reportId}`), 1200);

    } catch (error) {
      const msg = error.response?.data?.message || error.message || 'Failed to analyze report. Please try again.';
      setUploadError(msg);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (reportId, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this report?')) return;

    setDeletingId(reportId);
    try {
      await reportService.deleteReport(reportId);
      setReports(reports.filter(r => r._id !== reportId));
    } catch (error) {
      console.error('Failed to delete report:', error);
    } finally {
      setDeletingId(null);
    }
  };

  const cancelUpload = () => {
    setSelectedFile(null);
    setUploadError('');
    setUploadInfo('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="min-h-screen bg-surface pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-pink-100 via-pink-50 to-white rounded-2xl p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-text-primary mb-2">
              Welcome back, {user?.fullName?.split(' ')[0]}! 👋
            </h1>
            <p className="text-text-secondary text-lg">
              Upload your medical reports and get instant AI-powered insights.
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm text-center shrink-0">
            <div className="flex items-center justify-center space-x-2 text-primary font-bold text-3xl mb-1">
              <Activity className="h-7 w-7" />
              <span>{reports.length}</span>
            </div>
            <p className="text-text-muted text-xs uppercase tracking-wider font-semibold">
              Reports Analyzed
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left: Upload + History */}
          <div className="lg:col-span-2 space-y-8">

            {/* Upload Card */}
            <Card>
              <h2 className="text-xl font-bold text-text-primary mb-4 flex items-center">
                <UploadCloud className="mr-2 text-primary h-6 w-6" />
                Upload New Report
              </h2>

              {uploadError && <Alert type="error" message={uploadError} className="mb-4" />}
              {uploadInfo && <Alert type="info" message={uploadInfo} className="mb-4" />}

              <div
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors
                  ${selectedFile
                    ? 'border-primary bg-primary-light'
                    : 'border-border-dark hover:border-primary hover:bg-gray-50 cursor-pointer'
                  }`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => !selectedFile && fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png"
                />

                {!selectedFile ? (
                  <div>
                    <div className="flex justify-center mb-4">
                      <div className="bg-surface-card p-4 rounded-full">
                        <FileText className="h-8 w-8 text-text-muted" />
                      </div>
                    </div>
                    <p className="text-lg font-medium text-text-primary mb-1">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-text-muted text-sm">PDF, PNG, JPG — up to 10 MB</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <div className="bg-white p-3 rounded-full mb-3 shadow-sm">
                      {selectedFile.type.includes('pdf')
                        ? <FileText className="h-8 w-8 text-primary" />
                        : <ImageIcon className="h-8 w-8 text-primary" />
                      }
                    </div>
                    <p className="font-semibold text-text-primary mb-1">{selectedFile.name}</p>
                    <p className="text-xs text-text-muted mb-4">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                    <div className="flex space-x-3">
                      <Button variant="outline" onClick={cancelUpload}>
                        Cancel
                      </Button>
                      <Button onClick={handleUpload} isLoading={isUploading}>
                        {isUploading ? 'Analyzing…' : 'Analyze Report'}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Reports History */}
            <div>
              <h2 className="text-xl font-bold text-text-primary mb-4">Recent Reports</h2>

              {reports.length === 0 ? (
                <Card className="text-center py-12">
                  <FileText className="mx-auto h-12 w-12 text-border-dark mb-3" />
                  <p className="text-text-secondary font-medium">No reports analyzed yet</p>
                  <p className="text-sm text-text-muted mt-1">
                    Upload your first report above to get started
                  </p>
                </Card>
              ) : (
                <div className="space-y-4">
                  {reports.map((report) => (
                    <Card
                      key={report._id}
                      className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer"
                      hoverEffect
                      onClick={() => navigate(`/report/${report._id}`)}
                    >
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-lg text-text-primary mb-1 truncate">
                          {report.reportName}
                        </h3>
                        <p className="text-sm text-text-muted">
                          {formatDate(report.createdAt)} &bull;{' '}
                          {report.fileType?.includes('pdf') ? 'PDF Document' : 'Image'}
                        </p>
                      </div>
                      <div className="flex items-center space-x-3 shrink-0">
                        <span className="font-medium text-sm">
                          {getSeverityBadge(report.aiAnalysis?.severityLevel)}
                        </span>
                        <Button
                          onClick={(e) => { e.stopPropagation(); navigate(`/report/${report._id}`); }}
                          className="px-4 py-2 text-sm"
                        >
                          View <ArrowRight className="ml-1 h-4 w-4" />
                        </Button>
                        <button
                          onClick={(e) => handleDelete(report._id, e)}
                          disabled={deletingId === report._id}
                          className="p-2 rounded-lg text-text-muted hover:text-accent hover:bg-red-50 transition-colors disabled:opacity-50"
                          aria-label="Delete report"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Profile Sidebar */}
          <div>
            <Card className="sticky top-24">
              <h2 className="text-xl font-bold text-text-primary mb-6 flex items-center">
                <User className="mr-2 text-primary h-6 w-6" />
                Profile
              </h2>

              <div className="flex flex-col items-center mb-6">
                <div className="h-20 w-20 bg-primary-light rounded-full flex items-center justify-center mb-4 text-3xl font-bold text-primary shadow-sm">
                  {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                </div>
                <h3 className="font-bold text-lg text-text-primary">{user?.fullName || 'User'}</h3>
                <p className="text-text-secondary text-sm">{user?.email}</p>
              </div>

              <div className="border-t border-border-light pt-5 space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Member Since</span>
                  <span className="font-medium text-text-primary">
                    {user?.createdAt
                      ? new Date(user.createdAt).toLocaleDateString()
                      : 'Today'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Total Reports</span>
                  <span className="font-medium text-text-primary">{reports.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Critical Alerts</span>
                  <span className="font-medium text-accent">
                    {reports.filter(r => r.aiAnalysis?.severityLevel === 'Critical').length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Normal</span>
                  <span className="font-medium text-success">
                    {reports.filter(r => r.aiAnalysis?.severityLevel === 'Normal').length}
                  </span>
                </div>
              </div>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
