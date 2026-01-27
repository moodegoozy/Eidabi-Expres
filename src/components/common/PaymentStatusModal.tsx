import React, { useState } from 'react';
import { Upload, X, Check, FileText } from 'lucide-react';
import Modal from './Modal';
import { uploadInvoice } from '../../services/firebaseService';

interface PaymentStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (invoiceUrl?: string) => Promise<void>;
  itemId: string;
  itemType: 'shipment' | 'delivery';
  currentAmount: number;
}

const PaymentStatusModal: React.FC<PaymentStatusModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  itemId,
  itemType,
  currentAmount
}) => {
  const [invoiceFile, setInvoiceFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setInvoiceFile(file);
      // Create preview URL for images
      if (file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
      }
    }
  };

  const handleConfirm = async () => {
    setUploading(true);
    try {
      let invoiceUrl: string | undefined;
      
      if (invoiceFile) {
        invoiceUrl = await uploadInvoice(invoiceFile, itemType, itemId);
      }
      
      await onConfirm(invoiceUrl);
      
      // تنظيف
      setInvoiceFile(null);
      setPreviewUrl('');
      onClose();
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert('حدث خطأ أثناء تحديث حالة الدفع');
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    setInvoiceFile(null);
    setPreviewUrl('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="تأكيد الدفع" size="md">
      <div className="space-y-6">
        {/* معلومات المبلغ */}
        <div className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 rounded-2xl p-6 border-2 border-emerald-200/50">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
          <div className="text-center">
            <p className="text-sm font-bold text-emerald-700 mb-2">المبلغ المستحق</p>
            <p className="text-4xl font-black bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              {currentAmount.toLocaleString()} ر.س
            </p>
          </div>
        </div>

        {/* رفع الفاتورة (اختياري) */}
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm font-bold text-gray-800">
            <FileText size={18} className="text-blue-500" />
            إرفاق فاتورة (اختياري)
          </label>
          
          <div className="relative">
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileChange}
              className="hidden"
              id="invoice-upload"
            />
            <label
              htmlFor="invoice-upload"
              className="group cursor-pointer flex items-center justify-center gap-3 w-full px-6 py-8 border-2 border-dashed border-gray-300 rounded-2xl hover:border-blue-500 hover:bg-blue-50/30 transition-all duration-300"
            >
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <Upload size={28} className="text-blue-600" />
                </div>
                <p className="text-sm font-bold text-gray-700">
                  {invoiceFile ? invoiceFile.name : 'اضغط لاختيار ملف'}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  PNG, JPG, PDF (الحد الأقصى 5MB)
                </p>
              </div>
            </label>
          </div>

          {/* معاينة الصورة */}
          {previewUrl && (
            <div className="relative rounded-2xl overflow-hidden border-2 border-blue-200">
              <img 
                src={previewUrl} 
                alt="معاينة الفاتورة" 
                className="w-full h-48 object-contain bg-gray-50"
              />
              <button
                onClick={() => {
                  setInvoiceFile(null);
                  setPreviewUrl('');
                }}
                className="absolute top-2 left-2 p-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors shadow-lg"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* معلومات الملف */}
          {invoiceFile && !previewUrl && (
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl border border-blue-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                  <FileText size={20} className="text-white" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-800">{invoiceFile.name}</p>
                  <p className="text-xs text-gray-500">
                    {(invoiceFile.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              </div>
              <button
                onClick={() => setInvoiceFile(null)}
                className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
              >
                <X size={18} />
              </button>
            </div>
          )}
        </div>

        {/* تحذير */}
        <div className="flex items-start gap-3 p-4 bg-amber-50 border-2 border-amber-200 rounded-xl">
          <div className="w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="text-white text-sm font-bold">!</span>
          </div>
          <div>
            <p className="text-sm font-bold text-amber-900">تنبيه</p>
            <p className="text-xs text-amber-700 mt-1">
              سيتم تحديث حالة الدفع إلى "مدفوع" وتسجيل تاريخ الدفع. هذا الإجراء لا يمكن التراجع عنه.
            </p>
          </div>
        </div>

        {/* الأزرار */}
        <div className="flex gap-3 pt-4 border-t-2 border-gray-200">
          <button
            type="button"
            onClick={handleClose}
            disabled={uploading}
            className="flex-1 px-6 py-3 bg-gray-500 text-white rounded-xl font-bold hover:bg-gray-600 transition-colors disabled:opacity-50"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={uploading}
            className="group relative flex-1 px-6 py-3 bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-500/30 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative flex items-center justify-center gap-2">
              {uploading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>جاري التحديث...</span>
                </>
              ) : (
                <>
                  <Check size={20} />
                  <span>تأكيد الدفع</span>
                </>
              )}
            </div>
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default PaymentStatusModal;
