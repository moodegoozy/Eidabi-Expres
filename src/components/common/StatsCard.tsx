import { type ReactNode } from 'react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  color?: 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'cyan';
}

const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  icon,
  color = 'blue'
}) => {
  const colorConfig = {
    blue: {
      gradient: 'from-blue-500 via-blue-600 to-indigo-600',
      shadow: 'shadow-blue-500/50',
      glow: 'group-hover:shadow-blue-500/70',
      iconBg: 'bg-white/30',
    },
    green: {
      gradient: 'from-emerald-500 via-green-600 to-teal-600',
      shadow: 'shadow-emerald-500/50',
      glow: 'group-hover:shadow-emerald-500/70',
      iconBg: 'bg-white/30',
    },
    purple: {
      gradient: 'from-purple-500 via-violet-600 to-fuchsia-600',
      shadow: 'shadow-purple-500/50',
      glow: 'group-hover:shadow-purple-500/70',
      iconBg: 'bg-white/30',
    },
    orange: {
      gradient: 'from-orange-500 via-amber-600 to-yellow-500',
      shadow: 'shadow-orange-500/50',
      glow: 'group-hover:shadow-orange-500/70',
      iconBg: 'bg-white/30',
    },
    red: {
      gradient: 'from-red-500 via-rose-600 to-pink-600',
      shadow: 'shadow-red-500/50',
      glow: 'group-hover:shadow-red-500/70',
      iconBg: 'bg-white/30',
    },
    cyan: {
      gradient: 'from-cyan-500 via-teal-600 to-blue-500',
      shadow: 'shadow-cyan-500/50',
      glow: 'group-hover:shadow-cyan-500/70',
      iconBg: 'bg-white/30',
    }
  };

  const config = colorConfig[color];

  return (
    <div className="group relative p-2">
      {/* Background Glow */}
      <div className={`absolute inset-2 bg-gradient-to-br ${config.gradient} rounded-3xl blur-lg opacity-40 group-hover:opacity-70 transition-all duration-500`}></div>
      
      {/* Card */}
      <div className={`relative bg-gradient-to-br ${config.gradient} rounded-2xl shadow-2xl ${config.shadow} ${config.glow} transition-all duration-500 group-hover:scale-[1.02] group-hover:-translate-y-1`}>
        {/* Shine Effect */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/20 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        
        {/* Content */}
        <div className="relative p-6 flex flex-col items-center text-center min-h-[160px]">
          {/* Icon Container */}
          <div className={`relative w-16 h-16 ${config.iconBg} backdrop-blur-sm rounded-2xl flex items-center justify-center mb-4 shadow-lg transition-all duration-500 group-hover:scale-110 group-hover:rotate-6`}>
            <div className="absolute inset-0 bg-white/20 rounded-2xl blur-sm"></div>
            <div className="relative text-white">
              {icon}
            </div>
          </div>
          
          {/* Title */}
          <div className="text-sm text-white/95 font-semibold mb-3 tracking-wide">{title}</div>
          
          {/* Value */}
          <div className="text-4xl font-black text-white drop-shadow-lg transition-all duration-500 group-hover:scale-110">{value}</div>
          
          {/* Decorative dots */}
          <div className="absolute top-4 left-4 w-2 h-2 bg-white/30 rounded-full"></div>
          <div className="absolute bottom-4 right-4 w-2 h-2 bg-white/30 rounded-full"></div>
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
