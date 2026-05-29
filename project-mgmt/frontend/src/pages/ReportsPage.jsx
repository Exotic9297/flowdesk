import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Card, Button, Textarea, Select, PageHeader, Avatar, Spinner, Badge } from '../components/ui/components';
import { formatDate } from '../utils/helpers';
import { FileText, CheckCircle, Clock, AlertTriangle, BarChart2 } from 'lucide-react';

const MOOD_OPTIONS = [
  { value: 'great', label: '🚀 Great', color: 'green' },
  { value: 'good', label: '😊 Good', color: 'blue' },
  { value: 'okay', label: '😐 Okay', color: 'yellow' },
  { value: 'bad', label: '😕 Rough day', color: 'red' },
];

export default function ReportsPage() {
  const { isAdmin } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ completedWork: '', currentProgress: '', blockers: '', tomorrowPlan: '', hoursWorked: 8, mood: 'good' });

  useEffect(() => { loadReports(); }, []);

  const loadReports = async () => {
    setLoading(true);
    try {
      const res = await reportsAPI.getAll();
      setReports(res.data.reports);
      // Check if today's report already submitted (for employee)
      if (!isAdmin) {
        const today = new Date().toDateString();
        const todayReport = res.data.reports.find(r => new Date(r.date).toDateString() === today);
        if (todayReport) { setSubmitted(true); setForm({ completedWork: todayReport.completedWork, currentProgress: todayReport.currentProgress, blockers: todayReport.blockers, tomorrowPlan: todayReport.tomorrowPlan, hoursWorked: todayReport.hoursWorked, mood: todayReport.mood }); }
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await reportsAPI.submit(form);
      setSubmitted(true);
      loadReports();
    } catch (e) { alert(e.response?.data?.message || 'Failed to submit'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader title="Daily Reports" subtitle="Track daily work progress and submit reports" />

      {/* Employee: report form */}
      {!isAdmin && (
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <FileText size={18} className="text-blue-500" />
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Today's Report — {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
            {submitted && <Badge variant="green">Submitted</Badge>}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Mood selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">How was your day?</label>
              <div className="flex flex-wrap gap-2">
                {MOOD_OPTIONS.map(m => (
                  <button key={m.value} type="button" onClick={() => setForm(f => ({ ...f, mood: m.value }))}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${form.mood === m.value ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-blue-400'}`}>
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <Textarea label="✅ What did you complete today? *" value={form.completedWork} onChange={e => setForm(f => ({ ...f, completedWork: e.target.value }))} required placeholder="List out what you accomplished..." rows={3} />
            <Textarea label="📊 Current progress on ongoing work" value={form.currentProgress} onChange={e => setForm(f => ({ ...f, currentProgress: e.target.value }))} placeholder="E.g. Cart page is 60% complete..." rows={2} />
            <Textarea label="🚧 Any blockers or issues?" value={form.blockers} onChange={e => setForm(f => ({ ...f, blockers: e.target.value }))} placeholder="E.g. Waiting for API docs from client..." rows={2} />
            <Textarea label="📅 Plan for tomorrow" value={form.tomorrowPlan} onChange={e => setForm(f => ({ ...f, tomorrowPlan: e.target.value }))} placeholder="What will you work on tomorrow?..." rows={2} />

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">⏱ Hours worked today</label>
              <input type="number" min="0" max="24" step="0.5" value={form.hoursWorked} onChange={e => setForm(f => ({ ...f, hoursWorked: e.target.value }))}
                className="w-32 px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>

            <Button type="submit" loading={submitting} icon={submitted ? CheckCircle : undefined} className="w-full sm:w-auto">
              {submitted ? 'Update Report' : 'Submit Report'}
            </Button>
          </form>
        </Card>
      )}

      {/* Reports list */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">{isAdmin ? 'All Reports' : 'My Recent Reports'}</h3>
        {reports.length === 0 ? (
          <Card className="p-8 text-center text-sm text-gray-500 dark:text-gray-400">No reports yet.</Card>
        ) : (
          <div className="space-y-3">
            {reports.map(report => (
              <Card key={report._id} className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {isAdmin && <Avatar name={report.employee?.name} size="sm" />}
                    <div>
                      {isAdmin && <p className="text-sm font-semibold text-gray-900 dark:text-white">{report.employee?.name}</p>}
                      <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(report.date)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={MOOD_OPTIONS.find(m => m.value === report.mood)?.color || 'default'} size="xs">
                      {MOOD_OPTIONS.find(m => m.value === report.mood)?.label || report.mood}
                    </Badge>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock size={12} />{report.hoursWorked}h
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="font-medium text-green-600 dark:text-green-400 mb-1">✅ Completed</p>
                    <p className="text-gray-600 dark:text-gray-400">{report.completedWork}</p>
                  </div>
                  {report.currentProgress && (
                    <div>
                      <p className="font-medium text-blue-600 dark:text-blue-400 mb-1">📊 Progress</p>
                      <p className="text-gray-600 dark:text-gray-400">{report.currentProgress}</p>
                    </div>
                  )}
                  {report.blockers && (
                    <div>
                      <p className="font-medium text-red-500 mb-1">🚧 Blockers</p>
                      <p className="text-gray-600 dark:text-gray-400">{report.blockers}</p>
                    </div>
                  )}
                  {report.tomorrowPlan && (
                    <div>
                      <p className="font-medium text-purple-600 dark:text-purple-400 mb-1">📅 Tomorrow</p>
                      <p className="text-gray-600 dark:text-gray-400">{report.tomorrowPlan}</p>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
