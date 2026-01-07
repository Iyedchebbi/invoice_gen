import React from 'react';
import { Invoice, CURRENCIES } from '../types';
import { CreditCard, ExternalLink, ArrowRight } from 'lucide-react';

interface InvoicePreviewProps {
  invoice: Invoice;
}

export const InvoicePreview: React.FC<InvoicePreviewProps> = ({ invoice }) => {
  const currencySymbol = CURRENCIES.find(c => c.code === invoice.currency)?.symbol || '$';
  
  const subtotal = invoice.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  const taxAmount = subtotal * (invoice.taxRate / 100);
  const total = subtotal + taxAmount;

  return (
    <div id="invoice-preview" className="invoice-container bg-white w-full h-full min-h-[800px] p-10 md:p-14 rounded-[2rem] shadow-lg text-nixtio-black relative overflow-hidden flex flex-col justify-between print:shadow-none print:rounded-none">
      
      {/* Decorative Top Left Shape */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-nixtio-yellow rounded-br-[4rem] opacity-20 -z-0"></div>

      <div className="relative z-10 flex flex-col h-full">
        {/* Header */}
        <div className="flex justify-between items-start mb-12">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">INVOICE</h1>
            <p className="text-gray-400 font-medium">#{invoice.id}</p>
          </div>
          <div className="text-right">
            <h2 className="text-xl font-bold mb-1">{invoice.senderName || 'Your Business'}</h2>
            <div className="text-sm text-gray-500 leading-relaxed">
               <p>{invoice.senderEmail}</p>
               <p>{invoice.senderAddress}</p>
            </div>
          </div>
        </div>

        {/* Client & Date Info */}
        <div className="grid grid-cols-2 gap-8 mb-12">
          <div className="bg-gray-50 p-6 rounded-2xl">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Bill To</label>
            <h3 className="text-lg font-bold mb-1">{invoice.clientName || 'Client Name'}</h3>
            <div className="text-sm text-gray-500 leading-relaxed">
              <p>{invoice.clientEmail}</p>
              <p>{invoice.clientAddress}</p>
            </div>
          </div>
          <div className="flex flex-col gap-4 justify-center pl-4">
             <div className="flex justify-between border-b border-dashed border-gray-200 pb-2">
                <span className="text-gray-500">Issued Date</span>
                <span className="font-semibold">{invoice.date}</span>
             </div>
             <div className="flex justify-between border-b border-dashed border-gray-200 pb-2">
                <span className="text-gray-500">Due Date</span>
                <span className="font-semibold">{invoice.dueDate}</span>
             </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="mb-8 flex-grow">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                <th className="pb-4 pl-2">Description</th>
                <th className="pb-4 text-center">Qty</th>
                <th className="pb-4 text-right">Price</th>
                <th className="pb-4 text-right pr-2">Total</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {invoice.items.map((item) => (
                <tr key={item.id} className="border-b border-gray-50 last:border-0 group">
                  <td className="py-4 pl-2 font-medium text-gray-800">{item.description || 'Item description'}</td>
                  <td className="py-4 text-center text-gray-500">{item.quantity}</td>
                  <td className="py-4 text-right text-gray-500">{currencySymbol}{item.price.toFixed(2)}</td>
                  <td className="py-4 text-right font-semibold pr-2">{currencySymbol}{(item.quantity * item.price).toFixed(2)}</td>
                </tr>
              ))}
              {invoice.items.length === 0 && (
                 <tr>
                    <td colSpan={4} className="py-8 text-center text-gray-300 italic">No items added yet.</td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex flex-col items-end mb-12">
           <div className="w-64">
              <div className="flex justify-between py-2 text-gray-500">
                 <span>Subtotal</span>
                 <span>{currencySymbol}{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-2 text-gray-500">
                 <span>Tax ({invoice.taxRate}%)</span>
                 <span>{currencySymbol}{taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-4 border-t-2 border-nixtio-black mt-2 items-center">
                 <span className="text-lg font-bold">Total</span>
                 <span className="text-2xl font-bold text-nixtio-black">{currencySymbol}{total.toFixed(2)}</span>
              </div>
           </div>

           {/* Payment Link - Embedded */}
           {invoice.paymentLink && (
             <div className="mt-8 w-64">
                <a 
                  href={invoice.paymentLink}
                  target="_blank"
                  rel="noreferrer" 
                  className="group flex items-center justify-between bg-[#635BFF] hover:bg-[#5851E3] text-white p-4 rounded-xl shadow-lg shadow-indigo-200 transition-all duration-300 hover:scale-[1.02]"
                >
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider font-semibold opacity-80">Pay Online</span>
                    <span className="font-bold flex items-center gap-1">
                       Pay {currencySymbol}{total.toFixed(2)} <CreditCard size={14} className="opacity-80"/>
                    </span>
                  </div>
                  <div className="bg-white/20 p-2 rounded-lg group-hover:bg-white/30 transition-colors">
                    <ArrowRight size={18} />
                  </div>
                </a>
             </div>
           )}
        </div>

        {/* Footer Notes */}
        {(invoice.notes) && (
          <div className="bg-nixtio-yellow/10 p-6 rounded-2xl border border-nixtio-yellow/20">
             <h4 className="text-sm font-bold text-yellow-800 mb-1">Notes & Payment Terms</h4>
             <p className="text-sm text-yellow-900/80 whitespace-pre-wrap">{invoice.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
};