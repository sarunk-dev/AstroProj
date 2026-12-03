import React, { useState } from 'react';
import { 
  Zap, 
  CheckCircle2, 
  Download, 
  Calendar, 
  Code2, 
  Globe, 
  Copy, 
  Check, 
  Facebook, 
  Instagram, 
  HelpCircle,
  FileCode
} from 'lucide-react';

export const FreeAutomationGuide: React.FC = () => {
  const [copiedWorkflow, setCopiedWorkflow] = useState(false);

  const githubWorkflowYaml = `name: Daily Panchangam Auto Poster

on:
  schedule:
    # Runs daily at 00:30 UTC (6:00 AM IST)
    - cron: '30 0 * * *'
  workflow_dispatch:

jobs:
  publish-panchangam:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Code
        uses: actions/checkout@v3

      - name: Setup Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.10'

      - name: Install Dependencies
        run: pip install requests pillow

      - name: Run Panchangam Auto Poster
        env:
          FB_PAGE_ID: \${{ secrets.FB_PAGE_ID }}
          FB_ACCESS_TOKEN: \${{ secrets.FB_ACCESS_TOKEN }}
        run: python panchangam_auto_poster.py
`;

  const handleCopyYaml = () => {
    navigator.clipboard.writeText(githubWorkflowYaml);
    setCopiedWorkflow(true);
    setTimeout(() => setCopiedWorkflow(false), 2500);
  };

  const handleDownloadPython = () => {
    window.location.href = '/api/download-python-script';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">
      
      {/* Title Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-indigo-600 via-indigo-500 to-amber-500 flex items-center justify-center text-white font-bold shadow-sm shadow-indigo-600/30">
            <Zap className="w-5 h-5 fill-white text-white" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white font-serif">
              Free Social Media Automation Methods
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              3 zero-cost tools and strategies to schedule and automate daily Telugu Panchangam posts on Facebook & Instagram:
            </p>
          </div>
        </div>
      </div>

      {/* 3 Methods Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Method 1: Meta Business Suite */}
        <div className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-6 shadow-sm space-y-4 transition-all">
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider font-serif">
            <Calendar className="w-4 h-4 text-amber-400" />
            Method 1: Meta Business Suite (100% Free & Official)
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Facebook's official free scheduling tool. You don't need any paid subscription or developer keys. Upload and schedule the entire month's Telugu posters in one sitting.
          </p>

          <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside bg-slate-950 p-3.5 rounded-lg border border-slate-800/80">
            <li>Click <b>Download All ZIP</b> in the top bar to export all 30 HD Telugu posters.</li>
            <li>Go to <code className="text-indigo-400 font-mono">business.facebook.com</code> and open <b>Planner</b>.</li>
            <li>Click <b>Schedule Post</b>, upload the Telugu poster image, and paste the generated Telugu caption.</li>
            <li>Set to 6:00 AM daily. Meta will publish your Telugu Panchangam automatically every day!</li>
          </ol>
        </div>

        {/* Method 2: GitHub Actions Daily Cron */}
        <div className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-6 shadow-sm space-y-4 transition-all">
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider font-serif">
            <Code2 className="w-4 h-4 text-amber-400" />
            Method 2: GitHub Actions Cron (Free Python Script)
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            No need to keep any computer powered on. GitHub's free cloud runner executes a scheduled Python script every morning at 6:00 AM IST to post your Telugu image and caption to Meta Graph API.
          </p>

          <div className="space-y-2">
            <button
              onClick={handleDownloadPython}
              className="w-full flex items-center justify-center gap-2 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-all shadow-sm"
            >
              <Download className="w-4 h-4" /> Download Python Auto-Poster Script
            </button>
          </div>
        </div>

        {/* Method 3: Make.com / n8n */}
        <div className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-6 shadow-sm space-y-4 transition-all">
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider font-serif">
            <Globe className="w-4 h-4 text-amber-400" />
            Method 3: Make.com or n8n No-Code Webhooks
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Visual workflow automation platforms that can trigger from a Google Sheet update and publish directly to Facebook and Instagram.
          </p>

          <ul className="text-xs text-slate-300 space-y-2 list-disc list-inside bg-slate-950 p-3.5 rounded-lg border border-slate-800/80">
            <li>Make.com provides 1,000 free operations every month on their free plan.</li>
            <li>Connect Google Sheets Row Added &rarr; Meta Graph API Node without coding.</li>
          </ul>
        </div>

      </div>

      {/* GitHub Workflow YAML Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <FileCode className="w-4 h-4 text-amber-400" />
            GitHub Actions Workflow File (<code className="text-indigo-400 font-mono">daily_panchangam.yml</code>):
          </h3>

          <button
            onClick={handleCopyYaml}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-all border border-slate-700"
          >
            {copiedWorkflow ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-amber-400" />}
            {copiedWorkflow ? 'Copied!' : 'Copy YAML'}
          </button>
        </div>

        <pre className="bg-slate-950 border border-slate-800 p-4 rounded-lg text-xs text-slate-200 font-mono overflow-x-auto leading-relaxed">
          {githubWorkflowYaml}
        </pre>
      </div>

    </div>
  );
};
