/**
 * Filter Bar Component - Addictive, engaging filter design
 */

import { FilterType } from '../types';
import { TrendingUp, Heart, CheckCircle, Grid } from 'lucide-react';

interface FilterBarProps {
  filter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}

export const FilterBar = ({ filter, onFilterChange }: FilterBarProps) => {
  const filters = [
    { id: 'all' as FilterType, label: 'All Cases', icon: Grid, color: 'from-gray-600 to-gray-700' },
    { id: 'trending' as FilterType, label: 'Trending', icon: TrendingUp, color: 'from-orange-500 to-red-500' },
    { id: 'needsHelp' as FilterType, label: 'Needs Help', icon: Heart, color: 'from-red-500 to-pink-500' },
    { id: 'fullyFunded' as FilterType, label: 'Fully Funded', icon: CheckCircle, color: 'from-green-500 to-emerald-500' },
  ];

  return (
    <div className="bg-white border-b shadow-md sticky top-[73px] z-40">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
          {filters.map(({ id, label, icon: Icon, color }) => {
            const isActive = filter === id;
            return (
              <button
                key={id}
                onClick={() => onFilterChange(id)}
                className={`
                  flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm whitespace-nowrap
                  transition-all duration-300 transform
                  ${isActive
                    ? `bg-gradient-to-r ${color} text-white shadow-lg scale-105`
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:scale-102'
                  }
                `}
              >
                <Icon size={18} className={isActive ? 'animate-bounce' : ''} />
                {label}
                {isActive && (
                  <span className="ml-1 text-xs animate-pulse">●</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
