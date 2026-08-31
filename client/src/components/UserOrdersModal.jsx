import React from 'react';
import { X, Package, Eye, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { useState } from 'react';

export const UserOrdersModal = ({ userOrdersModalUser, setUserOrdersModalUser, orders, openReceiptModal }) => {
  if (!userOrdersModalUser) return null;

  const userOrders = orders.filter((o) => o.userId === userOrdersModalUser.id);
  const totalUserSpent = userOrders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/10">
      <div className="relative w-full max-w-3xl glass-modal rounded-3xl text-slate-200 my-8 max-h-[90vh] flex flex-col shadow-2xl border border-white/15 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-gray-200 bg-gray-50 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5">
            <Package className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-white uppercase tracking-wider">
              User Order History // {userOrdersModalUser.name}
            </span>
          </div>
          <button
            onClick={() => setUserOrdersModalUser(null)}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Summary Pill */}
        <div className="p-4 bg-white/5 border-b border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Name:</span>
            <span className="font-bold text-white truncate block mt-0.5">{userOrdersModalUser.name}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Email:</span>
            <span className="text-slate-200 truncate block mt-0.5">{userOrdersModalUser.email}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Total Orders:</span>
            <span className="font-bold text-emerald-400 mt-0.5 block">{userOrders.length}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Total Spent:</span>
            <span className="font-mono font-bold text-emerald-300 mt-0.5 block">
              {totalUserSpent.toLocaleString()} MMK
            </span>
          </div>
        </div>

        {/* Orders List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
          {userOrders.length === 0 ? (
            <div className="p-8 text-center text-slate-400 glass-card-static rounded-2xl border border-white/10">
              <p className="text-sm">No orders registered for this user account yet.</p>
            </div>
          ) : (
            userOrders.map((order) => {
              const status = order.paymentStatus || order.status || 'pending';

              return (
                <div
                  key={order.id}
                  className="glass-card-static rounded-2xl border border-white/10 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white font-mono">{order.orderNumber}</span>
                    </div>

                    <div className="text-slate-400 text-[11px] font-mono">
                      {new Date(order.createdAt).toLocaleDateString()} at{ ' ' }
                      {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>

                  {/* Items */}
                  <div className="space-y-1.5">
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between text-xs text-slate-200 bg-white/5 rounded-xl p-2.5 border border-white/5"
                      >
                        <div>
                          <span className="font-semibold text-white">{item.product.name}</span>
                          <span className="text-slate-400 text-[11px] ml-2">
                            ({item.selectedWeight}) x{item.quantity}
                          </span>
                        </div>
                        <span className="font-mono text-emerald-300 font-bold">
                          {(item.unitPrice * item.quantity).toLocaleString()} MMK
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 uppercase text-[10px] font-semibold">Payment:</span>
                      <span className="text-slate-200 font-medium">
                        {order.paymentMethod === 'KBZ_PAY' ? 'KBZ Pay (Escrow)' : 'Cash on Delivery'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="font-mono font-bold text-white text-sm">
                          {order.total.toLocaleString()} MMK
                        </span>
                      </div>

      {order.receiptUrl && (
        <button
          onClick={() =>
            openReceiptModal({
              url: order.receiptUrl,
              orderNumber: order.orderNumber,
              customerName: order.customerName,
              total: order.total,
              date: order.createdAt,
              paymentStatus: order.paymentStatus,
            })
          }
          className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-[11px] font-semibold rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Receipt</span>
        </button>
      )}

                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};