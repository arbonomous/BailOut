/**
 * Header Component - Addictive, attention-grabbing design
 */

import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { APP_CONFIG } from '../constants';
import { Zap, TrendingUp } from 'lucide-react';

export const Header = () => {
  return (
    <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-700 text-white shadow-2xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-white/20 rounded-full blur-xl animate-pulse" />
              <div className="relative bg-white/10 backdrop-blur-sm rounded-full p-2">
                <Zap className="text-yellow-300" size={28} />
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight drop-shadow-lg">
                {APP_CONFIG.NAME}
              </h1>
              <p className="text-sm text-blue-100 mt-0.5 font-medium">
                {APP_CONFIG.DESCRIPTION}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
              <TrendingUp size={16} className="text-yellow-300" />
              <span className="text-sm font-semibold">Live Updates</span>
            </div>
            <WalletMultiButton className="!bg-white !text-purple-600 hover:!bg-gray-100 !font-bold !px-6 !py-2.5 !rounded-full !shadow-lg hover:!scale-105 transition-transform duration-200" />
          </div>
        </div>
      </div>
    </div>
  );
};
