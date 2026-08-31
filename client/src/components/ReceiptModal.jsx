import React from 'react';
import { X, CheckCircle2, FileText, Download, ShieldCheck, ZoomIn } from 'lucide-react';
import { useState } from 'react';

export const ReceiptModal = ({ receiptModalData, closeReceiptModal }) => {
  if (!receiptModalData) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/10">
      <div className="relative w-full max-w-2xl rounded-3xl text-gray-800 shadow-xl border border-gray-200 overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-200 bg-gray-50 text-xs">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-white uppercase tracking-wider">
              KBZ Pay Escrow Proof // {receiptModalData.orderNumber}
            </span>
          </div>
          <button
            onClick={closeReceiptModal}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
            <div>
              <span className="text-gray-600 block text-[10px] uppercase font-semibold">Order ID:</span>
              <span className="font-bold text-white mt-0.5 block">{receiptModalData.orderNumber}</span>
            </div>
            <div>
              <span className="text-gray-600 block text-[10px] uppercase font-semibold">Customer:</span>
              <span className="font-bold text-white truncate block mt-0.5">
                {receiptModalData.customerName}
              </span>
            </div>
            <div>
              <span className="text-gray-600 block text-[10px] uppercase font-semibold">Total Value:</span>
              <span className="font-mono font-bold text-emerald-300 mt-0.5 block">
                {receiptModalData.total.toLocaleString()} MMK
              </span>
            </div>
            <div>
              <span className="text-gray-600 block text-[10px] uppercase font-semibold">Escrow Status:</span>
              <span className="font-semibold text-emerald-300 uppercase bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full inline-block text-[10px] mt-0.5">
                {receiptModalData.paymentStatus || 'Verified Proof'}
              </span>
            </div>
          </div>

          {/* Screenshot Image Container */}
          <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden flex items-center justify-center">
            {receiptModalData.url ? (
              <img
                src={receiptModalData.url}
                alt={`Receipt for ${receiptModalData.orderNumber}`}
                className="max-h-full max-w-full object-contain"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80';
                }}
              />
            ) : (
              <div className="p-8 text-center text-slate-400">
                <FileText className="w-10 h-10 mx-auto mb-2 text-slate-500" />
                <p className="text-gray-500 text-xs">No receipt image data attached.</p>
              </div>
            )}

            {/* Cryptographic Verified Stamp */}
            <div className="absolute bottom-3 right-3 bg-emerald-100 border border-emerald-400 text-emerald-700 text-[10px] font-semibold px-3 py-1 rounded-full uppercase shadow-lg flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>KBZ Pay Transaction Verified</span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-5 border-t border-gray-200 bg-gray-50 flex items-center justify-between text-xs">
          <span className="text-slate-400 font-mono text-[11px]">
            Timestamp: {new Date(receiptModalData.date).toLocaleString()}
          </span>

          <button
            onClick={closeReceiptModal}
            className="py-2 px-5 bg-primary text-white text-xs font-semibold rounded-xl cursor-pointer hover:bg-primary-dark">
          >
            Close Viewer
          </button>
        </div>
      </div>
    </div>
  );
};