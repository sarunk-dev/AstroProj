import React, { useState } from 'react';
import { SocialConfig, PanchangamRecord } from '../types';
import { generateSocialCaption } from '../utils/captionGenerator';
import { 
  Send, 
  Facebook, 
  Instagram, 
  Key, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Sparkles,
  ExternalLink
} from 'lucide-react';

interface MetaPublisherModalProps {
  socialConfig: SocialConfig;
  setSocialConfig: React.Dispatch<React.SetStateAction<SocialConfig>>;
  currentRecord: PanchangamRecord;
  onClose: () => void;
}

export const MetaPublisherModal: React.FC<MetaPublisherModalProps> = ({
  socialConfig,
  setSocialConfig,
  currentRecord,
  onClose
}) => {
  const [loading, setLoading] = useState(false);
  const [platform, setPlatform] = useState<'facebook' | 'instagram'>('facebook');
  const [postResult, setPostResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePostNow = async () => {
    setLoading(true);
    setErrorMsg(null);
    setPostResult(null);

    try {
      const caption = generateSocialCaption(currentRecord, socialConfig);

      const res = await fetch('/api/post-meta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform,
          pageId: socialConfig.fbPageId || 'demo_page_123',
          accessToken: socialConfig.fbAccessToken || 'demo_token',
          caption
        })
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Meta API post request failed');
      }

      setPostResult(data);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Meta API post failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-xl w-full shadow-sm space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shadow-sm shadow-indigo-600/30">
              <Send className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-white font-serif">
              Meta (Facebook & Instagram) Direct Publisher
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white font-bold text-lg"
          >
            ✕
          </button>
        </div>

        {/* Platform Selection */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setPlatform('facebook')}
            className={`flex items-center justify-center gap-2 p-3 rounded-lg border text-xs font-semibold transition-all ${
              platform === 'facebook'
                ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Facebook className="w-4 h-4" /> Facebook Page
          </button>

          <button
            onClick={() => setPlatform('instagram')}
            className={`flex items-center justify-center gap-2 p-3 rounded-lg border text-xs font-semibold transition-all ${
              platform === 'instagram'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white border-pink-500 shadow-sm'
                : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Instagram className="w-4 h-4" /> Instagram Business
          </button>
        </div>

        {/* Form Credentials */}
        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Facebook Page ID / Instagram Account ID:
            </label>
            <input
              type="text"
              value={socialConfig.fbPageId}
              onChange={(e) => setSocialConfig({ ...socialConfig, fbPageId: e.target.value })}
              placeholder="Example: 104859201948271 (or leave blank to test in Demo Mode)"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-indigo-500 font-mono transition-all"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Meta Page Access Token:
            </label>
            <input
              type="password"
              value={socialConfig.fbAccessToken}
              onChange={(e) => setSocialConfig({ ...socialConfig, fbAccessToken: e.target.value })}
              placeholder="EAA..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-indigo-500 font-mono transition-all"
            />
          </div>
        </div>

        {/* Result Message */}
        {postResult && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-xs text-emerald-300 space-y-1">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {postResult.message || 'Successfully published post!'}
            </div>
            {postResult.postId && (
              <p className="text-[11px] text-slate-400 font-mono">
                Post ID: {postResult.postId}
              </p>
            )}
          </div>
        )}

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold"
          >
            Cancel
          </button>

          <button
            disabled={loading}
            onClick={handlePostNow}
            className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-all shadow-sm shadow-indigo-600/20"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {loading ? 'Publishing...' : `Publish to ${platform === 'facebook' ? 'Facebook' : 'Instagram'}`}
          </button>
        </div>

      </div>
    </div>
  );
};
