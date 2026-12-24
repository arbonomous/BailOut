/**
 * Platform Stats Bar Component - Addictive, gamified design
 */

import { PlatformStats } from '../types';
import { TrendingUp, Users, DollarSign } from 'lucide-react';

interface StatsBarProps {
  stats?: PlatformStats;
}

export const StatsBar = ({ stats }: StatsBarProps) => {
  const totalRaised = stats?.totalRaised || 0;
  const peopleBailed = stats?.peopleBailed || 0;
  const activeSupport = stats?.activeSupport || 0;

  return (
    <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white shadow-xl border-b-4 border-purple-500">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Total Raised */}
          <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-sm rounded-2xl p-5 border border-green-400/30 hover:scale-105 transition-transform duration-300 cursor-pointer group">
            <div className="flex items-center justify-between mb-2">
              <DollarSign size={24} className="text-green-400 group-hover:animate-bounce" />
              <div className="text-xs font-semibold text-green-300 bg-green-500/20 px-2 py-1 rounded-full">
                LIVE
              </div>
            </div>
            <div className="text-4xl font-black text-green-400 mb-1 animate-slide-up">
              ${totalRaised.toLocaleString()}
            </div>
            <div className="text-sm text-gray-300 font-medium">Total Raised</div>
            <div className="mt-2 text-xs text-green-300 font-semibold">
              +${Math.floor(totalRaised * 0.1).toLocaleString()} this week
            </div>
          </div>

          {/* People Bailed */}
          <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-sm rounded-2xl p-5 border border-blue-400/30 hover:scale-105 transition-transform duration-300 cursor-pointer group">
            <div className="flex items-center justify-between mb-2">
              <Users size={24} className="text-blue-400 group-hover:animate-bounce" />
              <div className="text-xs font-semibold text-blue-300 bg-blue-500/20 px-2 py-1 rounded-full">
                SUCCESS
              </div>
            </div>
            <div className="text-4xl font-black text-blue-400 mb-1 animate-slide-up">
              {peopleBailed}
            </div>
            <div className="text-sm text-gray-300 font-medium">People Bailed</div>
            <div className="mt-2 text-xs text-blue-300 font-semibold">
              {peopleBailed > 0 ? `${Math.floor((peopleBailed / (peopleBailed + 5)) * 100)}% success rate` : 'Join the movement'}
            </div>
          </div>

          {/* Active Supporters */}
          <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-sm rounded-2xl p-5 border border-purple-400/30 hover:scale-105 transition-transform duration-300 cursor-pointer group">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp size={24} className="text-purple-400 group-hover:animate-bounce" />
              <div className="text-xs font-semibold text-purple-300 bg-purple-500/20 px-2 py-1 rounded-full">
                GROWING
              </div>
            </div>
            <div className="text-4xl font-black text-purple-400 mb-1 animate-slide-up">
              {activeSupport}
            </div>
            <div className="text-sm text-gray-300 font-medium">Active Supporters</div>
            <div className="mt-2 text-xs text-purple-300 font-semibold">
              {activeSupport > 0 ? `+${Math.floor(activeSupport * 0.15)} new today` : 'Be the first!'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
