import type { ShipmentStatus, DeliveryStatus, PaymentStatus } from '../../types';

interface StatusBadgeProps {
  status: ShipmentStatus | DeliveryStatus | PaymentStatus;
  type: 'shipment' | 'delivery' | 'payment';
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, type }) => {
  const getShipmentStatusConfig = (status: ShipmentStatus) => {
    const configs: Record<ShipmentStatus, { label: string; gradient: string; shadow: string; dotGradient: string }> = {
      pending: { 
        label: 'في الانتظار', 
        gradient: 'from-amber-100 via-amber-50 to-yellow-50 border-amber-300/50', 
        shadow: 'shadow-amber-200/50',
        dotGradient: 'bg-gradient-to-br from-amber-400 to-yellow-500'
      },
      received: { 
        label: 'تم الاستلام', 
        gradient: 'from-blue-100 via-blue-50 to-cyan-50 border-blue-300/50', 
        shadow: 'shadow-blue-200/50',
        dotGradient: 'bg-gradient-to-br from-blue-400 to-cyan-500'
      },
      in_warehouse: { 
        label: 'في المستودع', 
        gradient: 'from-purple-100 via-purple-50 to-pink-50 border-purple-300/50', 
        shadow: 'shadow-purple-200/50',
        dotGradient: 'bg-gradient-to-br from-purple-400 to-pink-500'
      },
      in_transit: { 
        label: 'في الطريق', 
        gradient: 'from-indigo-100 via-indigo-50 to-blue-50 border-indigo-300/50', 
        shadow: 'shadow-indigo-200/50',
        dotGradient: 'bg-gradient-to-br from-indigo-400 to-blue-500'
      },
      out_for_delivery: { 
        label: 'خارج للتوصيل', 
        gradient: 'from-cyan-100 via-cyan-50 to-teal-50 border-cyan-300/50', 
        shadow: 'shadow-cyan-200/50',
        dotGradient: 'bg-gradient-to-br from-cyan-400 to-teal-500'
      },
      delivered: { 
        label: 'تم التسليم', 
        gradient: 'from-emerald-100 via-emerald-50 to-green-50 border-emerald-300/50', 
        shadow: 'shadow-emerald-200/50',
        dotGradient: 'bg-gradient-to-br from-emerald-400 to-green-500'
      },
      returned: { 
        label: 'مرتجع', 
        gradient: 'from-orange-100 via-orange-50 to-amber-50 border-orange-300/50', 
        shadow: 'shadow-orange-200/50',
        dotGradient: 'bg-gradient-to-br from-orange-400 to-amber-500'
      },
      cancelled: { 
        label: 'ملغي', 
        gradient: 'from-red-100 via-red-50 to-rose-50 border-red-300/50', 
        shadow: 'shadow-red-200/50',
        dotGradient: 'bg-gradient-to-br from-red-400 to-rose-500'
      }
    };
    return configs[status];
  };

  const getDeliveryStatusConfig = (status: DeliveryStatus) => {
    const configs: Record<DeliveryStatus, { label: string; gradient: string; shadow: string; dotGradient: string }> = {
      pending: { 
        label: 'في الانتظار', 
        gradient: 'from-amber-100 via-amber-50 to-yellow-50 border-amber-300/50', 
        shadow: 'shadow-amber-200/50',
        dotGradient: 'bg-gradient-to-br from-amber-400 to-yellow-500'
      },
      confirmed: { 
        label: 'تم التأكيد', 
        gradient: 'from-blue-100 via-blue-50 to-cyan-50 border-blue-300/50', 
        shadow: 'shadow-blue-200/50',
        dotGradient: 'bg-gradient-to-br from-blue-400 to-cyan-500'
      },
      preparing: { 
        label: 'قيد التحضير', 
        gradient: 'from-purple-100 via-purple-50 to-pink-50 border-purple-300/50', 
        shadow: 'shadow-purple-200/50',
        dotGradient: 'bg-gradient-to-br from-purple-400 to-pink-500'
      },
      ready: { 
        label: 'جاهز للتوصيل', 
        gradient: 'from-indigo-100 via-indigo-50 to-blue-50 border-indigo-300/50', 
        shadow: 'shadow-indigo-200/50',
        dotGradient: 'bg-gradient-to-br from-indigo-400 to-blue-500'
      },
      picked_up: { 
        label: 'تم الاستلام', 
        gradient: 'from-cyan-100 via-cyan-50 to-teal-50 border-cyan-300/50', 
        shadow: 'shadow-cyan-200/50',
        dotGradient: 'bg-gradient-to-br from-cyan-400 to-teal-500'
      },
      in_transit: { 
        label: 'في الطريق', 
        gradient: 'from-teal-100 via-teal-50 to-green-50 border-teal-300/50', 
        shadow: 'shadow-teal-200/50',
        dotGradient: 'bg-gradient-to-br from-teal-400 to-green-500'
      },
      delivered: { 
        label: 'تم التوصيل', 
        gradient: 'from-emerald-100 via-emerald-50 to-green-50 border-emerald-300/50', 
        shadow: 'shadow-emerald-200/50',
        dotGradient: 'bg-gradient-to-br from-emerald-400 to-green-500'
      },
      cancelled: { 
        label: 'ملغي', 
        gradient: 'from-red-100 via-red-50 to-rose-50 border-red-300/50', 
        shadow: 'shadow-red-200/50',
        dotGradient: 'bg-gradient-to-br from-red-400 to-rose-500'
      }
    };
    return configs[status];
  };

  const getPaymentStatusConfig = (status: PaymentStatus) => {
    const configs: Record<PaymentStatus, { label: string; gradient: string; shadow: string; dotGradient: string }> = {
      pending: { 
        label: 'في الانتظار', 
        gradient: 'from-amber-100 via-amber-50 to-yellow-50 border-amber-300/50', 
        shadow: 'shadow-amber-200/50',
        dotGradient: 'bg-gradient-to-br from-amber-400 to-yellow-500'
      },
      paid: { 
        label: 'مدفوع', 
        gradient: 'from-emerald-100 via-emerald-50 to-green-50 border-emerald-300/50', 
        shadow: 'shadow-emerald-200/50',
        dotGradient: 'bg-gradient-to-br from-emerald-400 to-green-500'
      },
      partial: { 
        label: 'مدفوع جزئياً', 
        gradient: 'from-orange-100 via-orange-50 to-amber-50 border-orange-300/50', 
        shadow: 'shadow-orange-200/50',
        dotGradient: 'bg-gradient-to-br from-orange-400 to-amber-500'
      },
      refunded: { 
        label: 'مسترد', 
        gradient: 'from-gray-100 via-gray-50 to-slate-50 border-gray-300/50', 
        shadow: 'shadow-gray-200/50',
        dotGradient: 'bg-gradient-to-br from-gray-400 to-slate-500'
      }
    };
    return configs[status];
  };

  let config;
  if (type === 'shipment') {
    config = getShipmentStatusConfig(status as ShipmentStatus);
  } else if (type === 'delivery') {
    config = getDeliveryStatusConfig(status as DeliveryStatus);
  } else {
    config = getPaymentStatusConfig(status as PaymentStatus);
  }

  return (
    <span className={`group relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold border-2 bg-gradient-to-r ${config.gradient} ${config.shadow} transition-all duration-300 hover:scale-110 hover:shadow-lg`}>
      <span className={`relative w-2 h-2 rounded-full ${config.dotGradient} shadow-sm animate-pulse`}>
        <span className={`absolute inset-0 rounded-full ${config.dotGradient} opacity-75 blur-sm`}></span>
      </span>
      <span className="relative bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
        {config.label}
      </span>
    </span>
  );
};

export default StatusBadge;
