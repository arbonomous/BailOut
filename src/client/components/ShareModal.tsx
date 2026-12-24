/**
 * Share Modal Component
 */

import { Copy, Check } from 'lucide-react';
import { BailCase } from '../types';
import { shareToTwitter, shareToFacebook, shareToWhatsApp, copyToClipboard, getShareUrl } from '../utils';

interface ShareModalProps {
  case_: BailCase;
  copied: boolean;
  onCopy: () => void;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ case_, copied, onCopy, onClose }) => {
  const handleShare = async (platform: string) => {
    switch (platform) {
      case 'twitter':
        shareToTwitter(case_);
        break;
      case 'facebook':
        shareToFacebook(case_);
        break;
      case 'whatsapp':
        shareToWhatsApp(case_);
        break;
      case 'copy': {
        const success = await copyToClipboard(case_);
        if (success) {
          onCopy();
        }
        break;
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <h3 className="text-xl font-bold mb-4">Share {case_.name}'s Case</h3>

        <div className="space-y-3 mb-4">
          <button
            onClick={() => handleShare('twitter')}
            className="w-full bg-blue-400 hover:bg-blue-500 text-white px-4 py-3 rounded-lg font-semibold transition"
          >
            Share on Twitter
          </button>
          <button
            onClick={() => handleShare('facebook')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-semibold transition"
          >
            Share on Facebook
          </button>
          <button
            onClick={() => handleShare('whatsapp')}
            className="w-full bg-green-500 hover:bg-green-600 text-white px-4 py-3 rounded-lg font-semibold transition"
          >
            Share on WhatsApp
          </button>
          <button
            onClick={() => handleShare('copy')}
            className="w-full bg-gray-600 hover:bg-gray-700 text-white px-4 py-3 rounded-lg font-semibold transition flex items-center justify-center gap-2"
          >
            {copied ? <Check size={18} /> : <Copy size={18} />}
            {copied ? 'Link Copied!' : 'Copy Link'}
          </button>
        </div>

        <div className="text-xs text-gray-500 p-3 bg-gray-50 rounded mb-4">
          <strong>Share URL:</strong>
          <br />
          {getShareUrl(case_.id)}
        </div>

        <button
          onClick={onClose}
          className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg font-semibold transition"
        >
          Close
        </button>
      </div>
    </div>
  );
};

