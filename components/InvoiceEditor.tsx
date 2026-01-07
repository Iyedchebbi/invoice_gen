import React, { useState } from 'react';
import { Invoice, InvoiceItem, CURRENCIES } from '../types';
import { Card } from './ui/Card';
import { Input, TextArea } from './ui/Input';
import { Button } from './ui/Button';
import { Plus, Trash2, Link as LinkIcon, ExternalLink, Loader2 } from 'lucide-react';

interface InvoiceEditorProps {
  invoice: Invoice;
  setInvoice: React.Dispatch<React.SetStateAction<Invoice>>;
}

export const InvoiceEditor: React.FC<InvoiceEditorProps> = ({ invoice, setInvoice }) => {
  const [generatingLink, setGeneratingLink] = useState(false);

  const handleUpdate = (field: keyof Invoice, value: any) => {
    setInvoice(prev => ({ ...prev, [field]: value }));
  };

  const handleItemUpdate = (id: string, field: keyof InvoiceItem, value: any) => {
    setInvoice(prev => ({
      ...prev,
      items: prev.items.map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: Math.random().toString(36).substr(2, 9),
      description: '',
      quantity: 1,
      price: 0
    };
    setInvoice(prev => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const removeItem = (id: string) => {
    setInvoice(prev => ({ ...prev, items: prev.items.filter(i => i.id !== id) }));
  };

  const handleGeneratePaymentLink = async () => {
    setGeneratingLink(true);
    
    // Calculate total for simulation realism
    const subtotal = invoice.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Create a realistic looking mock Stripe link
    const mockId = Math.random().toString(36).substr(2, 12);
    const link = `https://checkout.stripe.com/pay/cs_live_${mockId}`;
    
    handleUpdate('paymentLink', link);
    setGeneratingLink(false);
  };

  return (
    <div className="flex flex-col gap-6 h-full overflow-y-auto pr-2 pb-10">
      
      {/* Main Details Section */}
      <Card className="flex flex-col gap-8">
        
        {/* Row 1: FROM and TO */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* FROM Section */}
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-bold flex items-center gap-2 text-cyan-500 uppercase tracking-widest">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-500"></span>
              From
            </h3>
            <div className="flex flex-col gap-3">
              <Input 
                placeholder="Sender Name" 
                value={invoice.senderName} 
                onChange={e => handleUpdate('senderName', e.target.value)}
                className="bg-nixtio-lightGray/30 focus:bg-white border-transparent"
              />
              <Input 
                placeholder="Sender Email" 
                value={invoice.senderEmail} 
                onChange={e => handleUpdate('senderEmail', e.target.value)}
                className="bg-nixtio-lightGray/30 focus:bg-white border-transparent"
              />
              <Input 
                placeholder="Sender Address (City, State)" 
                value={invoice.senderAddress} 
                onChange={e => handleUpdate('senderAddress', e.target.value)}
                className="bg-nixtio-lightGray/30 focus:bg-white border-transparent"
              />
            </div>
          </div>

          {/* BILL TO Section */}
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-bold flex items-center gap-2 text-indigo-500 uppercase tracking-widest">
               <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
               Bill To
            </h3>
            <div className="flex flex-col gap-3">
              <Input 
                placeholder="Client Name" 
                value={invoice.clientName} 
                onChange={e => handleUpdate('clientName', e.target.value)}
                className="bg-nixtio-lightGray/30 focus:bg-white border-transparent"
              />
              <Input 
                placeholder="Client Email" 
                value={invoice.clientEmail} 
                onChange={e => handleUpdate('clientEmail', e.target.value)}
                className="bg-nixtio-lightGray/30 focus:bg-white border-transparent"
              />
              <Input 
                placeholder="Client Address (City, State)" 
                value={invoice.clientAddress} 
                onChange={e => handleUpdate('clientAddress', e.target.value)}
                className="bg-nixtio-lightGray/30 focus:bg-white border-transparent"
              />
            </div>
          </div>

        </div>

        <div className="h-px bg-gray-100 w-full"></div>

        {/* Row 2: Metadata Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Input 
            label="Number" 
            value={invoice.id} 
            onChange={e => handleUpdate('id', e.target.value)} 
            className="font-mono bg-nixtio-lightGray/30"
          />
          <Input 
            type="date" 
            label="Date" 
            value={invoice.date} 
            onChange={e => handleUpdate('date', e.target.value)} 
            className="bg-nixtio-lightGray/30"
          />
          <Input 
            type="date" 
            label="Due Date" 
            value={invoice.dueDate} 
            onChange={e => handleUpdate('dueDate', e.target.value)} 
            className="bg-nixtio-lightGray/30"
          />
          <div className="flex flex-col gap-1.5">
             <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide ml-1">Currency</label>
             <select 
               className="w-full px-4 py-3 rounded-xl bg-nixtio-lightGray/30 border-2 border-transparent focus:border-nixtio-black/10 outline-none cursor-pointer text-nixtio-black"
               value={invoice.currency}
               onChange={e => handleUpdate('currency', e.target.value)}
             >
               {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>)}
             </select>
          </div>
        </div>

      </Card>

      {/* Items Card */}
      <Card className="flex flex-col gap-4">
        <h3 className="text-xl font-bold">Line Items</h3>
        <div className="flex flex-col gap-4">
          {invoice.items.map((item, index) => (
            <div key={item.id} className="bg-nixtio-lightGray/30 p-4 rounded-2xl group animate-slide-up" style={{animationDelay: `${index * 50}ms`}}>
              <div className="flex gap-3 mb-3">
                <div className="flex-1 relative">
                  <Input 
                    placeholder="Item Description" 
                    value={item.description} 
                    onChange={e => handleItemUpdate(item.id, 'description', e.target.value)}
                    containerClassName="w-full"
                  />
                </div>
                <button 
                  onClick={() => removeItem(item.id)}
                  className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                  title="Remove Item"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  type="number" 
                  label="Qty" 
                  value={item.quantity} 
                  onChange={e => handleItemUpdate(item.id, 'quantity', parseFloat(e.target.value))} 
                />
                <Input 
                  type="number" 
                  label="Price" 
                  value={item.price} 
                  onChange={e => handleItemUpdate(item.id, 'price', parseFloat(e.target.value))} 
                />
              </div>
            </div>
          ))}
        </div>
        
        <Button onClick={addItem} variant="secondary" className="mt-2 self-start text-sm py-2 px-4">
          <Plus size={16} className="mr-2" /> Add New Item
        </Button>
      </Card>

      {/* Footer Details */}
      <Card>
        <h3 className="text-xl font-bold mb-4">Final Details</h3>
        
        {/* Payment Link Section */}
        <div className="mb-6 bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
          <div className="flex items-center justify-between mb-2">
             <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm uppercase">
               <LinkIcon size={14} />
               Payment Link
             </div>
             {invoice.paymentLink && (
               <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">Active</span>
             )}
          </div>
          
          {!invoice.paymentLink ? (
            <Button 
              onClick={handleGeneratePaymentLink} 
              disabled={generatingLink}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200"
            >
              {generatingLink ? (
                <span className="flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin" /> Generating Link...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Create Stripe Payment Link
                </span>
              )}
            </Button>
          ) : (
            <div className="flex flex-col gap-2">
              <Input 
                value={invoice.paymentLink}
                onChange={(e) => handleUpdate('paymentLink', e.target.value)}
                className="bg-white border-indigo-200 text-sm py-2"
              />
              <div className="flex gap-2">
                 <a 
                   href={invoice.paymentLink} 
                   target="_blank" 
                   rel="noreferrer"
                   className="flex-1 flex items-center justify-center gap-2 bg-white border border-indigo-200 text-indigo-700 rounded-xl py-2 text-sm font-medium hover:bg-indigo-50 transition-colors"
                 >
                   <ExternalLink size={14} /> Test Link
                 </a>
                 <Button 
                   onClick={handleGeneratePaymentLink}
                   variant="ghost" 
                   className="text-xs text-indigo-400 hover:text-indigo-700 px-3"
                 >
                   Regenerate
                 </Button>
              </div>
            </div>
          )}
        </div>

        <div className="grid gap-4">
          <Input 
             type="number" 
             label="Tax Rate (%)" 
             value={invoice.taxRate} 
             onChange={e => handleUpdate('taxRate', parseFloat(e.target.value))} 
          />
          <TextArea 
            placeholder="Payment details, thank you note, etc." 
            label="Notes"
            value={invoice.notes}
            onChange={e => handleUpdate('notes', e.target.value)}
          />
        </div>
      </Card>

    </div>
  );
};