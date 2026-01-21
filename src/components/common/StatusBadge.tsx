import type { ShipmentStatus, DeliveryStatus, PaymentStatus } from '../../types';

interface StatusBadgeProps {
  status: ShipmentStatus | DeliveryStatus | PaymentStatus;
  type: 'shipment' | 'delivery' | 'payment';
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, type }) => {
  const getShipmentStatusConfig = (status: ShipmentStatus) => {
    const configs: Record<ShipmentStatus, { label: string; color: string; dotColor: string }> = {
      pending: { label: 'في الانتظار', color: 'bg-amber-50 text-amber-700 border-amber-200', dotColor: 'bg-amber-500' },
      received: { label: 'تم الاستلام', color: 'bg-blue-50 text-blue-700 border-blue-200', dotColor: 'bg-blue-500' },
      in_warehouse: { label: 'في المستودع', color: 'bg-purple-50 text-purple-700 border-purple-200', dotColor: 'bg-purple-500' },
      in_transit: { label: 'في الطريق', color: 'bg-indigo-50 text-indigo-700 border-indigo-200', dotColor: 'bg-indigo-500' },
      out_for_delivery: { label: 'خارج للتوصيل', color: 'bg-cyan-50 text-cyan-700 border-cyan-200', dotColor: 'bg-cyan-500' },
      delivered: { label: 'تم التسليم', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', dotColor: 'bg-emerald-500' },
      returned: { label: 'مرتجع', color: 'bg-orange-50 text-orange-700 border-orange-200', dotColor: 'bg-orange-500' },
      cancelled: { label: 'ملغي', color: 'bg-red-50 text-red-700 border-red-200', dotColor: 'bg-red-500' }
    };
    return configs[status];
  };

  const getDeliveryStatusConfig = (status: DeliveryStatus) => {
    const configs: Record<DeliveryStatus, { label: string; color: string; dotColor: string }> = {
      pending: { label: 'في الانتظار', color: 'bg-amber-50 text-amber-700 border-amber-200', dotColor: 'bg-amber-500' },
      confirmed: { label: 'تم التأكيد', color: 'bg-blue-50 text-blue-700 border-blue-200', dotColor: 'bg-blue-500' },
      preparing: { label: 'قيد التحضير', color: 'bg-purple-50 text-purple-700 border-purple-200', dotColor: 'bg-purple-500' },
      ready: { label: 'جاهز للتوصيل', color: 'bg-indigo-50 text-indigo-700 border-indigo-200', dotColor: 'bg-indigo-500' },
      picked_up: { label: 'تم الاستلام', color: 'bg-cyan-50 text-cyan-700 border-cyan-200', dotColor: 'bg-cyan-500' },
      in_transit: { label: 'في الطريق', color: 'bg-teal-50 text-teal-700 border-teal-200', dotColor: 'bg-teal-500' },
      delivered: { label: 'تم التوصيل', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', dotColor: 'bg-emerald-500' },
      cancelled: { label: 'ملغي', color: 'bg-red-50 text-red-700 border-red-200', dotColor: 'bg-red-500' }
    };
    return configs[status];
  };

  const getPaymentStatusConfig = (status: PaymentStatus) => {
    const configs: Record<PaymentStatus, { label: string; color: string; dotColor: string }> = {
      pending: { label: 'في الانتظار', color: 'bg-amber-50 text-amber-700 border-amber-200', dotColor: 'bg-amber-500' },
      paid: { label: 'مدفوع', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', dotColor: 'bg-emerald-500' },
      partial: { label: 'مدفوع جزئياً', color: 'bg-orange-50 text-orange-700 border-orange-200', dotColor: 'bg-orange-500' },
      refunded: { label: 'مسترد', color: 'bg-gray-50 text-gray-700 border-gray-200', dotColor: 'bg-gray-500' }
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
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotColor}`}></span>
      {config.label}
    </span>
  );
};

export default StatusBadge;
