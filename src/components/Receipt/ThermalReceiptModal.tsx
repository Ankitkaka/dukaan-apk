import React, { useRef } from 'react';
import { X, Printer, Share2, Download, CheckCircle2, QrCode, Store, Phone, MapPin } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { Invoice } from '../../types';

export const ThermalReceiptModal: React.FC = () => {
  const {
    selectedInvoiceForModal,
    setSelectedInvoiceForModal,
    shopProfile,
    formatCurrency,
    t,
    language,
  } = useShop();

  const receiptRef = useRef<HTMLDivElement>(null);

  if (!selectedInvoiceForModal) return null;

  const inv = selectedInvoiceForModal;

  const handlePrint = () => {
    window.print();
  };

  const handleShareWhatsApp = () => {
    const itemsList = inv.items
      .map((it) => `${it.name} x ${it.quantity} ${it.unit} = ₹${it.total}`)
      .join('\n');
    const msg = `*${shopProfile.name}*\n*बिल / रसीद #${inv.invoiceNumber}*\nदिनांक: ${inv.date}\nग्राहक: ${inv.customerName}\n\n*आइटम सूची:*\n${itemsList}\n\n*कुल योग: ₹${inv.grandTotal}*\nभुगतान: ${inv.paymentMode}\n\n${shopProfile.receiptFooter || 'धन्यवाद, फिर पधारें!'}`;
    const cleanPhone = inv.customerPhone ? inv.customerPhone.replace(/\D/g, '') : '';
    const url = cleanPhone
      ? `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  // Generate UPI QR Code URL
  // Format: upi://pay?pa=UPI_ID&pn=SHOP_NAME&am=AMOUNT&cu=INR&tn=BILL_NO
  const upiPayUrl = `upi://pay?pa=${encodeURIComponent(shopProfile.upiId)}&pn=${encodeURIComponent(
    shopProfile.name
  )}&am=${inv.grandTotal}&cu=INR&tn=${encodeURIComponent(inv.invoiceNumber)}`;
  const qrImageSrc = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
    upiPayUrl
  )}`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-auto">
        
        {/* Top Control Bar (Hidden in Print) */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 bg-slate-900 text-white print:hidden">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="font-bold text-xs">{inv.invoiceNumber} Ready</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            <button
              onClick={handleShareWhatsApp}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-colors shadow-xs"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>

            <button
              onClick={() => setSelectedInvoiceForModal(null)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* THERMAL RECEIPT BODY (Print Target) */}
        <div
          ref={receiptRef}
          className="p-6 bg-white text-slate-900 font-mono text-xs max-h-[78vh] overflow-y-auto print:max-h-none print:p-0 print:overflow-visible"
        >
          {/* Shop Header */}
          <div className="text-center space-y-1 pb-3 border-b-2 border-dashed border-slate-300">
            <div className="inline-block px-2 py-0.5 text-[10px] font-extrabold uppercase rounded bg-slate-100 text-slate-700 tracking-wider">
              {shopProfile.enableGst ? 'कर इनवॉइस / TAX INVOICE' : 'कैश मेमो / CASH MEMO'}
            </div>
            <h2 className="text-base font-extrabold font-sans tracking-tight text-slate-950">
              {shopProfile.name}
            </h2>
            <p className="text-[11px] text-slate-600 font-sans leading-tight">
              {shopProfile.address}
            </p>
            <div className="text-[10px] text-slate-500">
              Phone: {shopProfile.phone} {shopProfile.altPhone ? `| ${shopProfile.altPhone}` : ''}
            </div>
            {shopProfile.enableGst && shopProfile.gstNumber && (
              <div className="text-[10px] font-bold text-slate-700">
                GSTIN: {shopProfile.gstNumber}
              </div>
            )}
          </div>

          {/* Invoice Meta */}
          <div className="py-2.5 border-b border-dashed border-slate-300 text-[11px] space-y-0.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Bill No:</span>
              <span className="font-bold text-slate-900">{inv.invoiceNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Date/Time:</span>
              <span className="text-slate-800">{inv.date}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Customer:</span>
              <span className="font-bold text-slate-900">{inv.customerName}</span>
            </div>
            {inv.customerPhone && (
              <div className="flex justify-between">
                <span className="text-slate-500">Phone:</span>
                <span className="text-slate-800">{inv.customerPhone}</span>
              </div>
            )}
          </div>

          {/* Items Table */}
          <div className="py-2.5 border-b-2 border-dashed border-slate-300">
            <table className="w-full text-left text-[11px]">
              <thead className="text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="pb-1">Item</th>
                  <th className="pb-1 text-center">Qty</th>
                  <th className="pb-1 text-right">Rate</th>
                  <th className="pb-1 text-right">Amt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inv.items.map((item, idx) => (
                  <tr key={idx} className="py-1">
                    <td className="py-1 pr-1">
                      <div className="font-sans font-semibold text-slate-900 leading-tight">
                        {item.name}
                      </div>
                    </td>
                    <td className="py-1 text-center whitespace-nowrap">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="py-1 text-right">{formatCurrency(item.unitPrice)}</td>
                    <td className="py-1 text-right font-bold text-slate-900">
                      {formatCurrency(item.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Calculations & Totals */}
          <div className="py-2.5 space-y-1 text-[11px] border-b-2 border-dashed border-slate-300">
            <div className="flex justify-between">
              <span className="text-slate-500">Subtotal:</span>
              <span>{formatCurrency(inv.subtotal)}</span>
            </div>
            {inv.totalDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount:</span>
                <span>-{formatCurrency(inv.totalDiscount)}</span>
              </div>
            )}
            {inv.totalTax > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>GST Tax:</span>
                <span>+{formatCurrency(inv.totalTax)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-black pt-1 border-t border-slate-300 text-slate-950 font-sans">
              <span>GRAND TOTAL:</span>
              <span>{formatCurrency(inv.grandTotal)}</span>
            </div>
          </div>

          {/* Payment Details */}
          <div className="py-2.5 text-[11px] space-y-0.5 border-b border-dashed border-slate-300">
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Mode:</span>
              <span className="font-bold text-slate-900">{inv.paymentMode}</span>
            </div>
            {inv.paymentMode === 'CASH' && inv.cashReceived !== undefined && (
              <>
                <div className="flex justify-between">
                  <span className="text-slate-500">Cash Tendered:</span>
                  <span>{formatCurrency(inv.cashReceived)}</span>
                </div>
                {inv.changeReturned !== undefined && inv.changeReturned > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Change Returned:</span>
                    <span>{formatCurrency(inv.changeReturned)}</span>
                  </div>
                )}
              </>
            )}
            {inv.notes && (
              <div className="pt-1 text-[10px] text-slate-500 italic">Note: {inv.notes}</div>
            )}
          </div>

          {/* UPI QR Code Section */}
          <div className="py-3 text-center space-y-1.5 flex flex-col items-center">
            <div className="text-[10px] text-slate-500 font-sans">
              Scan to Pay with PhonePe / GPay / Paytm
            </div>
            <img
              src={qrImageSrc}
              alt="UPI QR Code"
              className="w-24 h-24 border border-slate-200 rounded p-1 bg-white"
            />
            <div className="text-[10px] font-bold text-slate-700">{shopProfile.upiId}</div>
          </div>

          {/* Receipt Footer Message */}
          <div className="text-center pt-2 text-[10px] text-slate-500 font-sans border-t border-slate-200 leading-tight">
            <p>{shopProfile.receiptFooter}</p>
            <p className="mt-0.5 text-[9px] text-slate-400">Software by Dukaan Manager</p>
          </div>
        </div>
      </div>
    </div>
  );
};
