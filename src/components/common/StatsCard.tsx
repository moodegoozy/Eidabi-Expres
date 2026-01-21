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
    blue: 'from-blue-500 to-blue-600',
    green: 'from-emerald-500 to-emerald-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-amber-600',
    red: 'from-red-500 to-rose-600',
    cyan: 'from-cyan-500 to-teal-600'
  };

  return (
    <div className={`bg-gradient-to-br ${colorConfig[color]} rounded-2xl shadow-lg text-white`}>
      {/* المحتوى مع padding كافي من كل الجهات */}
      <div className="p-6 flex flex-col items-center text-center min-h-[140px]">
        {/* الأيقونة */}
        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-3">
          {icon}
        </div>
        
        {/* العنوان */}
        <div className="text-sm text-white/90 font-medium mb-2">{title}</div>
        
        {/* الرقم */}
        <div className="text-3xl font-bold">{value}</div>
      </div>
    </div>
  );
};

export default StatsCard;
