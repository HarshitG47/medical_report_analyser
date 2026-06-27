import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import reportService from '../services/reportService';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import Loader from '../components/common/Loader';
import { formatDate, getSeverityColor, getSeverityBadge } from '../utils/helpers';
import {
  ArrowLeft, Download, AlertTriangle, FileText,
  Activity, HeartPulse, Info, RefreshCw,
} from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

// Safe default for analysis when AI is unavailable
const EMPTY_ANALYSIS = {
  summary: [],
  keyFindings: [],
  alerts: [],
  severityLevel: 'Unknown',
  rawResponse: '',
};

const ReportDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const reportRef = useRef(null);

  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [isReanalyzing, setIsReanalyzing] = useState(false);
  const [reanalyzeError, setReanalyzeError] = useState('');
  const [reanalyzeSuccess, setReanalyzeSuccess] = useState(false);

  // Guard: if no id param, go back to dashboard immediately
  useEffect(() => {
    if (!id || id === 'undefined') {
      navigate('/dashboard', { replace: true });
    }
  }, [id, navigate]);

  useEffect(() => {
    if (id && id !== 'undefined') {
      fetchReportDetails();
    }
  }, [id]);

  const fetchReportDetails = async () => {
    try {
      const data = await reportService.getReportById(id);
      setReport(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load report details.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReanalyze = async () => {
    setIsReanalyzing(true);
    setReanalyzeError('');
    setReanalyzeSuccess(false);
    try {
      const updated = await reportService.reanalyzeReport(id);
      setReport(updated);
      setReanalyzeSuccess(true);
    } catch (err) {
      const msg = err.response?.data?.message || 'Re-analysis failed. Please try again later.';
      setReanalyzeError(msg);
    } finally {
      setIsReanalyzing(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    setIsDownloading(true);
    try {
      const canvas = await html2canvas(reportRef.current, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`MedAI-${report.reportName.replace(/\s+/g, '-')}.pdf`);
    } catch (err) {
      console.error('Error generating PDF:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) return <Loader fullScreen />;

  if (error) {
    return (
      <div className="min-h-screen pt-24 px-4 max-w-3xl mx-auto">
        <Alert type="error" message={error} />
        <Button onClick={() => navigate('/dashboard')} className="mt-4" variant="outline">
          ← Back to Dashboard
        </Button>
      </div>
    );
  }

  if (!report) return null;

  // Safe analysis object — always has all fields
  const analysis = {
    ...EMPTY_ANALYSIS,
    ...(report.aiAnalysis || {}),
  };

  const hasAiData =
    analysis.summary.length > 0 ||
    analysis.keyFindings.length > 0 ||
    analysis.alerts.length > 0;

  // Build radar chart data only when we have enough numeric findings
  const hasChartData = analysis.keyFindings.length > 2;
  const chartData = hasChartData
    ? {
        labels: analysis.keyFindings
          .slice(0, 6)
          .map(f =>
            f.parameter.length > 15
              ? f.parameter.substring(0, 15) + '…'
              : f.parameter
          ),
        datasets: [
          {
            label: 'Status Level',
            data: analysis.keyFindings.slice(0, 6).map(f => {
              const s = (f.status || '').toLowerCase();
              if (s.includes('high') || s.includes('elevated') || s.includes('critical')) return 3;
              if (s.includes('normal') || s.includes('optimal')) return 2;
              return 1;
            }),
            backgroundColor: 'rgba(228, 4, 67, 0.15)',
            borderColor: '#E40443',
            borderWidth: 2,
            pointBackgroundColor: '#E40443',
          },
        ],
      }
    : null;

  const chartOptions = {
    maintainAspectRatio: false,
    scales: {
      r: {
        min: 0,
        max: 3,
        ticks: { stepSize: 1, display: false },
        grid: { color: 'rgba(0,0,0,0.06)' },
        pointLabels: { font: { size: 11 }, color: '#4B465C' },
      },
    },
    plugins: { legend: { display: false } },
  };

  return (
    <div className="min-h-screen bg-surface pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Header Actions */}
        <div className="flex justify-between items-center">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center text-text-secondary hover:text-primary transition-colors font-medium"
          >
            <ArrowLeft className="h-5 w-5 mr-1" /> Back to Dashboard
          </button>

          <Button
            onClick={handleDownloadPDF}
            variant="outline"
            isLoading={isDownloading}
            className="hidden sm:flex"
          >
            <Download className="h-4 w-4 mr-2" /> Download PDF
          </Button>
        </div>

        {/* AI unavailable notice with re-analyze button */}
        {!hasAiData && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-yellow-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-yellow-800 text-sm">AI analysis unavailable</p>
                <p className="text-yellow-700 text-xs mt-0.5">
                  The Gemini API quota was exceeded when this report was uploaded.
                  Your file is still saved — click Re-analyze when quota resets.
                </p>
              </div>
            </div>
            <Button
              onClick={handleReanalyze}
              isLoading={isReanalyzing}
              className="shrink-0 text-sm py-2 px-4"
            >
              <RefreshCw className="h-4 w-4 mr-1.5" />
              {isReanalyzing ? 'Analyzing…' : 'Re-analyze'}
            </Button>
          </div>
        )}

        {reanalyzeError && (
          <Alert type="error" message={reanalyzeError} />
        )}
        {reanalyzeSuccess && (
          <Alert type="success" message="Report successfully re-analyzed!" />
        )}

        {/* Report Content */}
        <div ref={reportRef} className="space-y-6 bg-surface p-1 rounded-xl">

          {/* Report Header Card */}
          <Card className="border-t-4 border-t-primary">
            <div className="flex flex-col md:flex-row justify-between md:items-center border-b border-border-light pb-6 mb-6 gap-4">
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl md:text-3xl font-bold text-text-primary mb-2 break-words">
                  {report.reportName}
                </h1>
                <p className="text-text-muted flex items-center text-sm">
                  <FileText className="h-4 w-4 mr-1 shrink-0" />
                  Uploaded on {formatDate(report.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <p className="text-xs text-text-muted font-medium uppercase tracking-wider">Severity</p>
                  <p className="font-bold text-lg text-text-primary">{analysis.severityLevel}</p>
                </div>
                <div className={`${getSeverityColor(analysis.severityLevel)} p-3 rounded-full shadow-md`}>
                  <HeartPulse className="h-7 w-7" />
                </div>
              </div>
            </div>

            {/* Alerts */}
            {analysis.alerts.length > 0 && (
              <div className="space-y-3 mb-6">
                {analysis.alerts.map((alert, index) => (
                  <div
                    key={index}
                    className="bg-red-50 border-l-4 border-accent p-4 rounded-r-lg flex items-start"
                  >
                    <AlertTriangle className="h-5 w-5 text-accent mr-3 shrink-0 mt-0.5" />
                    <p className="text-accent font-medium text-sm">{alert}</p>
                  </div>
                ))}
              </div>
            )}

            {/* AI Summary */}
            <div>
              <h2 className="text-lg font-bold text-text-primary mb-4 flex items-center">
                <Activity className="mr-2 text-primary h-5 w-5" />
                AI Summary
              </h2>
              {analysis.summary.length > 0 ? (
                <ul className="space-y-2">
                  {analysis.summary.map((point, index) => (
                    <li key={index} className="flex items-start">
                      <span className="h-2 w-2 bg-primary rounded-full mt-2 mr-3 shrink-0" />
                      <span className="text-text-secondary leading-relaxed text-sm">{point}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex items-center text-text-muted bg-surface-light rounded-lg p-4 text-sm">
                  <Info className="h-4 w-4 mr-2 shrink-0" />
                  No AI summary available for this report.
                </div>
              )}
            </div>
          </Card>

          {/* Key Findings + Chart */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* Findings Table */}
            <Card className="md:col-span-2">
              <h2 className="text-lg font-bold text-text-primary mb-4">Key Findings</h2>
              {analysis.keyFindings.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-border-light">
                    <thead className="bg-surface-light">
                      <tr>
                        {['Parameter', 'Value', 'Status'].map(col => (
                          <th
                            key={col}
                            className="px-5 py-3 text-left text-xs font-bold text-text-secondary uppercase tracking-wider"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-border-light">
                      {analysis.keyFindings.map((finding, index) => {
                        const status = (finding.status || '').toLowerCase();
                        const isAbnormal =
                          status.includes('high') ||
                          status.includes('low') ||
                          status.includes('abnormal') ||
                          status.includes('elevated') ||
                          status.includes('critical');
                        return (
                          <tr key={index} className="hover:bg-surface-light transition-colors">
                            <td className="px-5 py-3 text-sm font-medium text-text-primary">
                              {finding.parameter}
                            </td>
                            <td className="px-5 py-3 text-sm text-text-secondary">
                              {finding.value}
                            </td>
                            <td className="px-5 py-3">
                              <span
                                className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                  isAbnormal
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-green-100 text-green-800'
                                }`}
                              >
                                {finding.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="flex items-center text-text-muted bg-surface-light rounded-lg p-4 text-sm">
                  <Info className="h-4 w-4 mr-2 shrink-0" />
                  No key findings were extracted for this report.
                </div>
              )}
            </Card>

            {/* Radar Chart */}
            <Card>
              <h2 className="text-lg font-bold text-text-primary mb-4">Health Overview</h2>
              {hasChartData ? (
                <div className="h-64">
                  <Radar data={chartData} options={chartOptions} />
                </div>
              ) : (
                <div className="h-64 flex flex-col items-center justify-center bg-surface-light rounded-lg border border-dashed border-border-dark text-center px-4">
                  <Activity className="h-8 w-8 text-text-muted mb-2" />
                  <p className="text-text-secondary text-xs">
                    Not enough numeric parameters to render a chart.
                  </p>
                </div>
              )}
            </Card>

          </div>
        </div>

        {/* Mobile Download */}
        <div className="sm:hidden pb-8">
          <Button onClick={handleDownloadPDF} className="w-full" isLoading={isDownloading}>
            <Download className="h-5 w-5 mr-2" /> Download Full Report
          </Button>
        </div>

      </div>
    </div>
  );
};

export default ReportDetailPage;
