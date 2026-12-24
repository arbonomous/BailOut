/**
 * Case Card Component - Addictive, engaging design with micro-interactions
 */

import { useState } from 'react';
import { Heart, MessageCircle, Share2, DollarSign, MapPin, Clock, Users, TrendingUp, Zap, Sparkles } from 'lucide-react';
import { BailCase, Comment } from '../types';
import { formatTimeAgo, generatePlaceholderImage, calculateProgress } from '../utils';

interface CaseCardProps {
  case_: BailCase;
  comments: Comment[];
  selectedArrest: string | null;
  onLike: (caseId: string) => void;
  onCommentClick: (caseId: string) => void;
  onShare: (bailCase: BailCase) => void;
  onDonate: (bailCase: BailCase) => void;
  onComment: (caseId: string, comment: string) => void;
  newComment: string;
  onCommentChange: (value: string) => void;
}

export const CaseCard = ({
  case_,
  comments,
  selectedArrest,
  onLike,
  onCommentClick,
  onShare,
  onDonate,
  onComment,
  newComment,
  onCommentChange,
}: CaseCardProps) => {
  const [isLiked, setIsLiked] = useState(false);
  const [likeAnimation, setLikeAnimation] = useState(false);
  const progress = calculateProgress(case_.raised, case_.bail);
  const isUrgent = progress < 20 && case_.bail > 1000;
  const isAlmostFunded = progress >= 80 && progress < 100;

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikeAnimation(true);
    onLike(case_.id);
    setTimeout(() => setLikeAnimation(false), 600);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden hover-lift animate-slide-up border border-gray-100 transition-all duration-300 group">
      {/* Urgency/Trending Badges */}
      <div className="relative">
        {case_.trending && (
          <div className="absolute top-3 left-3 z-10 bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-white px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-lg animate-pulse">
            <TrendingUp size={14} />
            🔥 TRENDING NOW
          </div>
        )}
        {isUrgent && !case_.trending && (
          <div className="absolute top-3 left-3 z-10 bg-gradient-to-r from-red-600 to-orange-600 text-white px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-lg animate-pulse">
            <Zap size={14} />
            ⚡ URGENT - Needs Help
          </div>
        )}
        {isAlmostFunded && (
          <div className="absolute top-3 right-3 z-10 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-lg">
            <Sparkles size={14} />
            💎 Almost There!
          </div>
        )}
        {case_.fullyFunded && (
          <div className="absolute top-3 left-1/2 transform -translate-x-1/2 z-10 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 text-white px-6 py-2 rounded-full text-sm font-bold flex items-center gap-2 shadow-2xl animate-bounce-in">
            ✓ FULLY FUNDED - Processing Release
          </div>
        )}

        {/* Hero Image */}
        <div className="relative h-64 bg-gradient-to-br from-purple-100 to-blue-100 overflow-hidden">
          <img
            src={case_.image || generatePlaceholderImage(case_.name)}
            alt={case_.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          
          {/* Name overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
            <h3 className="text-2xl font-bold mb-1 drop-shadow-lg">
              {case_.name}
              {case_.age ? `, ${case_.age}` : ''}
            </h3>
            <p className="text-sm font-semibold text-red-300 drop-shadow-md">{case_.charges}</p>
          </div>
        </div>
      </div>

      <div className="p-5">
        {/* Location & Time */}
        <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
          <span className="flex items-center gap-1.5">
            <MapPin size={16} className="text-blue-500" />
            {case_.location}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock size={16} className="text-gray-400" />
            {formatTimeAgo(case_.arrestTime)}
          </span>
        </div>

        {/* Story */}
        {case_.story && (
          <div className="mb-4 p-3 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border-l-4 border-blue-500">
            <p className="text-sm text-gray-700 leading-relaxed">{case_.story}</p>
          </div>
        )}

        {/* Funding Progress - Enhanced */}
        <div className="mb-5">
          <div className="flex justify-between items-center mb-2">
            <div>
              <span className="text-2xl font-bold text-green-600">
                ${case_.raised.toFixed(0)}
              </span>
              <span className="text-sm text-gray-500 ml-2">raised</span>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">Goal</div>
              <div className="text-lg font-bold text-gray-700">${case_.bail}</div>
            </div>
          </div>
          
          {/* Progress Bar with Animation */}
          <div className="relative w-full bg-gray-200 rounded-full h-4 overflow-hidden shadow-inner">
            <div
              className="h-full transition-all duration-1000 ease-out relative overflow-hidden"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500" />
              {progress > 0 && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
              )}
              {isAlmostFunded && (
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-300 via-yellow-200 to-yellow-300 animate-pulse" />
              )}
            </div>
            {progress > 0 && (
              <div className="absolute top-0 left-0 right-0 h-full flex items-center justify-center">
                <span className="text-xs font-bold text-white drop-shadow-md">
                  {progress.toFixed(0)}%
                </span>
              </div>
            )}
          </div>

          {/* Supporters & Social Proof */}
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Users size={18} className="text-blue-500" />
              <span className="font-semibold">{case_.supporters}</span>
              <span>supporters</span>
            </div>
            {case_.supporters > 10 && (
              <div className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-semibold">
                Community Favorite
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons - Enhanced with animations */}
        <div className="flex gap-2 mb-4 border-t pt-4">
          <button
            onClick={handleLike}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold transition-all duration-200 ${
              isLiked || case_.likes > 0
                ? 'bg-red-50 text-red-600 hover:bg-red-100'
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Heart
              size={20}
              className={`${isLiked || case_.likes > 0 ? 'fill-red-500 text-red-500' : ''} ${
                likeAnimation ? 'animate-heartbeat' : ''
              }`}
            />
            <span className="font-bold">{case_.likes}</span>
          </button>
          
          <button
            onClick={() => onCommentClick(case_.id)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold transition-all duration-200 ${
              selectedArrest === case_.id
                ? 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            <MessageCircle size={20} className="text-blue-500" />
            <span className="font-bold">{Array.isArray(comments) ? comments.length : 0}</span>
          </button>
          
          <button
            onClick={() => onShare(case_)}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold bg-gray-50 text-gray-600 hover:bg-gray-100 transition-all duration-200"
          >
            <Share2 size={20} className="text-purple-500" />
            <span>Share</span>
          </button>
        </div>

        {/* Donation Button - More prominent */}
        <button
          onClick={() => onDonate(case_)}
          disabled={case_.fullyFunded}
          className={`w-full py-4 rounded-xl font-bold text-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-lg ${
            case_.fullyFunded
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : isUrgent
              ? 'bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white hover:shadow-2xl hover:scale-105 animate-pulse-glow'
              : 'bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 hover:from-green-700 hover:via-emerald-700 hover:to-teal-700 text-white hover:shadow-2xl hover:scale-105'
          }`}
        >
          <DollarSign size={24} />
          {case_.fullyFunded ? '✓ Fully Funded!' : isUrgent ? '⚡ Help Now - Urgent!' : '💚 Contribute Now'}
        </button>

        {/* Comments Section - Enhanced */}
        {selectedArrest === case_.id && (
          <div className="mt-4 pt-4 border-t animate-slide-up">
            <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
              {Array.isArray(comments) && comments.length > 0 ? (
                comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="bg-gradient-to-r from-blue-50 to-purple-50 p-3 rounded-xl border border-blue-100 animate-slide-up"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-bold text-sm text-gray-800">{comment.author}</span>
                      <span className="text-xs text-gray-500">
                        {comment.time || formatTimeAgo(comment.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">{comment.text}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-gray-400 text-sm">
                  No comments yet. Be the first to show support! 💬
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => onCommentChange(e.target.value)}
                placeholder="Leave a supportive comment..."
                className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                onKeyPress={(e) => e.key === 'Enter' && onComment(case_.id, newComment)}
              />
              <button
                onClick={() => onComment(case_.id, newComment)}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 font-semibold transition-all duration-200 hover:scale-105 shadow-lg"
              >
                Post
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
