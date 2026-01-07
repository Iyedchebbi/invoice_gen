import React, { useState } from 'react';
import { InvoiceEditor } from './components/InvoiceEditor';
import { InvoicePreview } from './components/InvoicePreview';
import { Invoice } from './types';
import { Printer, Box, CreditCard, PieChart, Users, Settings, LogOut, Mail, CheckCircle2, Loader2, Globe, TestTube, TrendingUp, DollarSign, Calendar, MoreHorizontal, User, Lock, Bell } from 'lucide-react';
import { Button } from './components/ui/Button';
import { Card } from './components/ui/Card';
import { Input } from './components/ui/Input';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './components/LoginPage';
import { SubscriptionPage } from './components/SubscriptionPage';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

// --- TYPES & CONFIG ---

const WEBHOOK_URLS = {
  test: 'https://president.app.n8n.cloud/webhook-test/37765f11-905b-4594-af01-1ae82cc3034b',
  production: 'https://president.app.n8n.cloud/webhook/37765f11-905b-4594-af01-1ae82cc3034b'
};

type ViewType = 'editor' | 'clients' | 'invoices' | 'reports' | 'settings';

const initialInvoice: Invoice = {
  id: 'INV-001',
  date: new Date().toISOString().split('T')[0],
  dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  currency: 'USD',
  taxRate: 10,
  senderName: 'Nixtio Design',
  senderEmail: 'hello@nixtio.com',
  senderAddress: '123 Creator Way, Digital City',
  clientName: 'Acme Corp',
  clientEmail: 'billing@acme.com',
  clientAddress: '456 Business Park, Enterprise Valley',
  items: [
    { id: '1', description: 'UI/UX Design for Dashboard', quantity: 1, price: 1200 },
    { id: '2', description: 'Frontend Implementation', quantity: 40, price: 85 }
  ],
  notes: 'Thank you for your business! Payment is due within 7 days.'
};

const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

// --- SUB-COMPONENTS FOR VIEWS ---

const HistoryView: React.FC = () => (
  <div className="flex flex-col gap-6 p-4 h-full overflow-y-auto animate-fade-in">
    <div className="flex justify-between items-center">
      <h2 className="text-2xl font-bold">Invoice History</h2>
      <Button variant="ghost">Export CSV</Button>
    </div>
    <Card className="overflow-hidden !p-0">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-100">
          <tr>
            <th className="p-4 pl-6">Invoice ID</th>
            <th className="p-4">Client</th>
            <th className="p-4">Date</th>
            <th className="p-4">Amount</th>
            <th className="p-4">Status</th>
            <th className="p-4"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {[
            { id: 'INV-005', client: 'Acme Corp', date: '2023-10-24', amount: '$4,600.00', status: 'Paid' },
            { id: 'INV-004', client: 'Stark Ind', date: '2023-10-15', amount: '$12,500.00', status: 'Pending' },
            { id: 'INV-003', client: 'Wayne Ent', date: '2023-09-30', amount: '$2,350.00', status: 'Paid' },
            { id: 'INV-002', client: 'Cyberdyne', date: '2023-09-12', amount: '$8,900.00', status: 'Overdue' },
          ].map((inv) => (
            <tr key={inv.id} className="hover:bg-gray-50/50 transition-colors">
              <td className="p-4 pl-6 font-medium">{inv.id}</td>
              <td className="p-4">{inv.client}</td>
              <td className="p-4 text-gray-500">{inv.date}</td>
              <td className="p-4 font-mono">{inv.amount}</td>
              <td className="p-4">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  inv.status === 'Paid' ? 'bg-green-100 text-green-700' :
                  inv.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {inv.status}
                </span>
              </td>
              <td className="p-4 text-right">
                <button className="p-2 hover:bg-gray-200 rounded-lg text-gray-400">
                  <MoreHorizontal size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  </div>
);

const ClientsView: React.FC = () => (
  <div className="flex flex-col gap-6 p-4 h-full overflow-y-auto animate-fade-in">
    <div className="flex justify-between items-center">
      <h2 className="text-2xl font-bold">Clients</h2>
      <Button>Add Client</Button>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[
        { name: 'Acme Corp', email: 'billing@acme.com', spent: '$14,200', projects: 3 },
        { name: 'Stark Industries', email: 'tony@stark.com', spent: '$52,000', projects: 1 },
        { name: 'Wayne Enterprises', email: 'finance@wayne.com', spent: '$8,500', projects: 5 },
        { name: 'Cyberdyne Systems', email: 'skynet@cyberdyne.com', spent: '$12,900', projects: 2 },
      ].map((client, i) => (
        <Card key={i} className="flex flex-col gap-4 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold text-lg">
              {client.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="font-bold">{client.name}</h3>
              <p className="text-xs text-gray-500">{client.email}</p>
            </div>
          </div>
          <div className="h-px bg-gray-100 w-full" />
          <div className="flex justify-between text-sm">
            <div className="flex flex-col">
              <span className="text-gray-400 text-xs">Total Spent</span>
              <span className="font-semibold">{client.spent}</span>
            </div>
            <div className="flex flex-col text-right">
              <span className="text-gray-400 text-xs">Projects</span>
              <span className="font-semibold">{client.projects}</span>
            </div>
          </div>
        </Card>
      ))}
    </div>
  </div>
);

const ReportsView: React.FC = () => (
  <div className="flex flex-col gap-6 p-4 h-full overflow-y-auto animate-fade-in">
    <h2 className="text-2xl font-bold">Financial Overview</h2>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card className="bg-nixtio-black text-white">
        <div className="flex justify-between items-start mb-4">
          <div className="p-2 bg-white/10 rounded-lg"><DollarSign size={20} /></div>
          <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded">+12.5%</span>
        </div>
        <p className="text-gray-400 text-sm">Total Revenue</p>
        <h3 className="text-3xl font-bold mt-1">$48,250.00</h3>
      </Card>
      <Card>
        <div className="flex justify-between items-start mb-4">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><TrendingUp size={20} /></div>
          <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded">+4.2%</span>
        </div>
        <p className="text-gray-400 text-sm">Outstanding</p>
        <h3 className="text-3xl font-bold mt-1">$12,400.00</h3>
      </Card>
      <Card>
        <div className="flex justify-between items-start mb-4">
          <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><Calendar size={20} /></div>
        </div>
        <p className="text-gray-400 text-sm">Invoices Paid</p>
        <h3 className="text-3xl font-bold mt-1">24</h3>
      </Card>
    </div>
    <Card className="flex-1 flex items-center justify-center min-h-[300px] bg-white border border-dashed border-gray-200">
      <div className="text-center text-gray-400">
        <PieChart size={48} className="mx-auto mb-2 opacity-20" />
        <p>Detailed analytics charts coming soon</p>
      </div>
    </Card>
  </div>
);

const SettingsView: React.FC<{ user: any }> = ({ user }) => (
  <div className="flex flex-col gap-6 p-4 h-full overflow-y-auto animate-fade-in max-w-2xl">
    <h2 className="text-2xl font-bold">Account Settings</h2>
    
    <Card className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 bg-gray-200 rounded-full overflow-hidden">
           <img src={user?.photoURL || "https://picsum.photos/200"} alt="Profile" className="w-full h-full object-cover" />
        </div>
        <div>
          <Button variant="secondary" className="text-sm py-2 px-4">Change Photo</Button>
        </div>
      </div>

      <div className="grid gap-4">
        <div className="grid grid-cols-2 gap-4">
           <Input label="First Name" defaultValue={user?.displayName?.split(' ')[0] || ''} />
           <Input label="Last Name" defaultValue={user?.displayName?.split(' ')[1] || ''} />
        </div>
        <Input label="Email Address" defaultValue={user?.email || ''} disabled className="opacity-70" />
        
        <div className="pt-4 border-t border-gray-100">
          <h3 className="font-bold mb-4 flex items-center gap-2"><Lock size={16} /> Security</h3>
          <Button variant="ghost" className="text-red-500 hover:text-red-600 hover:bg-red-50 justify-start px-0">
             Reset Password
          </Button>
        </div>
        
        <div className="pt-4 border-t border-gray-100">
          <h3 className="font-bold mb-4 flex items-center gap-2"><Bell size={16} /> Notifications</h3>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-nixtio-yellow focus:ring-nixtio-yellow" />
            <span className="text-sm">Email me when invoice is viewed</span>
          </label>
        </div>
      </div>
      
      <div className="flex justify-end gap-3 mt-4">
        <Button variant="ghost">Cancel</Button>
        <Button>Save Changes</Button>
      </div>
    </Card>
  </div>
);

// --- MAIN DASHBOARD COMPONENT ---

const Dashboard: React.FC = () => {
  const [invoice, setInvoice] = useState<Invoice>(initialInvoice);
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);
  const [useTestWebhook, setUseTestWebhook] = useState(false);
  const [activeTab, setActiveTab] = useState<ViewType>('editor');
  
  const { currentUser, signOut } = useAuth();

  const handlePrint = () => {
    setTimeout(() => { window.print(); }, 100);
  };

  const handleSendToN8n = async () => {
    setIsSending(true);
    setSendSuccess(false);

    try {
      const element = document.getElementById('invoice-preview');
      if (!element) throw new Error('Preview element not found');

      const canvas = await html2canvas(element, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      
      const pdfBlob = pdf.output('blob');
      const base64Pdf = await blobToBase64(pdfBlob);
      const base64Content = base64Pdf.split(',')[1];

      const payload = {
        invoiceData: invoice,
        userEmail: currentUser?.email || 'unknown',
        environment: useTestWebhook ? 'test' : 'production',
        file: {
            name: `Invoice-${invoice.id}.pdf`,
            mimeType: 'application/pdf',
            data: base64Content
        }
      };

      const targetUrl = useTestWebhook ? WEBHOOK_URLS.test : WEBHOOK_URLS.production;
      const response = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setSendSuccess(true);
        setTimeout(() => setSendSuccess(false), 3000);
      } else {
        alert('Failed to send invoice. Please try again.');
      }
    } catch (error) {
      console.error('Error sending invoice:', error);
      alert('An error occurred.');
    } finally {
      setIsSending(false);
    }
  };

  const NavButton = ({ id, icon: Icon }: { id: ViewType, icon: any }) => (
    <div 
      onClick={() => setActiveTab(id)}
      className={`
        p-3 rounded-xl cursor-pointer transition-all duration-300 group relative
        ${activeTab === id 
          ? 'bg-nixtio-yellow text-nixtio-black shadow-sm scale-105' 
          : 'text-gray-400 hover:text-nixtio-black hover:bg-white'}
      `}
    >
      <Icon size={24} />
      {activeTab === id && (
        <span className="absolute left-full ml-4 bg-nixtio-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none md:hidden">
          {id.charAt(0).toUpperCase() + id.slice(1)}
        </span>
      )}
    </div>
  );

  return (
    <>
      <div className="flex h-screen w-full bg-cream-200 text-nixtio-black font-sans overflow-hidden">
        
        {/* Sidebar */}
        <aside className="w-20 lg:w-24 bg-cream-200 flex flex-col items-center py-8 gap-8 border-r border-cream-300/50 no-print flex-shrink-0 z-20">
          <div className="w-12 h-12 bg-nixtio-black rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
            Nx
          </div>
          <nav className="flex flex-col gap-6 items-center flex-1">
            <NavButton id="editor" icon={Box} />
            <NavButton id="clients" icon={Users} />
            <NavButton id="invoices" icon={CreditCard} />
            <NavButton id="reports" icon={PieChart} />
          </nav>
          
          <div className="flex flex-col gap-4 items-center">
            <button 
              onClick={() => signOut()}
              title="Sign Out"
              className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl cursor-pointer transition-all"
            >
              <LogOut size={24} />
            </button>
            <NavButton id="settings" icon={Settings} />
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col h-full relative">
          
          {/* Top Header */}
          <header className="h-20 px-8 flex items-center justify-between no-print flex-shrink-0">
            <div>
              <h1 className="text-2xl font-bold text-nixtio-black capitalize">
                {activeTab === 'editor' ? 'Invoice Generator' : activeTab}
              </h1>
              <p className="text-gray-500 text-sm">
                Welcome back, {currentUser?.displayName || currentUser?.email?.split('@')[0] || 'User'}.
              </p>
            </div>
          </header>

          {/* Render Active View */}
          <div className="flex-1 overflow-hidden relative">
            
            {activeTab === 'editor' ? (
              /* EDITOR VIEW LAYOUT */
              <div className="h-full p-4 md:p-8 pt-2 grid lg:grid-cols-12 gap-6 overflow-hidden">
                <section className="lg:col-span-5 h-full flex flex-col gap-6 overflow-hidden no-print">
                  <div className="flex items-center justify-between px-2">
                    <h2 className="text-lg font-bold flex items-center gap-2">Details & Configuration</h2>
                    <span className="text-xs bg-black/5 px-2 py-1 rounded text-gray-500 font-medium">Auto-save on</span>
                  </div>
                  <InvoiceEditor invoice={invoice} setInvoice={setInvoice} />
                </section>

                <section className="lg:col-span-7 h-full flex flex-col gap-6 overflow-hidden relative">
                  <div className="flex items-center justify-between px-2 no-print">
                    <h2 className="text-lg font-bold">Live Preview</h2>
                    <div className="flex gap-3 items-center">
                      <div className="flex items-center gap-2 mr-2 bg-white px-3 py-1.5 rounded-xl border border-gray-100 shadow-sm">
                        <button
                          onClick={() => setUseTestWebhook(!useTestWebhook)}
                          className="flex items-center gap-2 outline-none"
                          title={useTestWebhook ? "Switch to Production" : "Switch to Test"}
                        >
                          {useTestWebhook ? (
                            <>
                              <TestTube size={14} className="text-orange-500" />
                              <span className="text-xs font-bold text-orange-500">TEST MODE</span>
                            </>
                          ) : (
                            <>
                              <Globe size={14} className="text-green-600" />
                              <span className="text-xs font-bold text-green-600">PRODUCTION</span>
                            </>
                          )}
                        </button>
                      </div>

                      <Button 
                        onClick={handleSendToN8n} 
                        disabled={isSending || sendSuccess}
                        className={`flex items-center gap-2 text-sm px-5 py-2 transition-all ${sendSuccess ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-white text-nixtio-black hover:bg-gray-100 shadow-sm'}`}
                      >
                        {isSending ? ( <><Loader2 size={16} className="animate-spin" /> Sending...</> ) : 
                         sendSuccess ? ( <><CheckCircle2 size={16} /> Sent!</> ) : 
                         ( <><Mail size={16} /> Send via Email</> )}
                      </Button>
                      <Button onClick={handlePrint} className="flex items-center gap-2 text-sm px-5 py-2">
                          <Printer size={16} /> Download PDF
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex-1 bg-gray-100 rounded-[2.5rem] p-4 md:p-6 overflow-y-auto shadow-inner no-print border border-black/5">
                      <div className="w-full max-w-2xl mx-auto h-full shadow-2xl rounded-[2rem] transform transition-transform hover:scale-[1.01] duration-500">
                        <InvoicePreview invoice={invoice} />
                      </div>
                  </div>
                </section>
              </div>
            ) : (
              /* OTHER VIEWS CONTAINER */
              <div className="h-full p-4 md:p-8 pt-0">
                {activeTab === 'clients' && <ClientsView />}
                {activeTab === 'invoices' && <HistoryView />}
                {activeTab === 'reports' && <ReportsView />}
                {activeTab === 'settings' && <SettingsView user={currentUser} />}
              </div>
            )}

          </div>
        </main>
      </div>

      {/* DEDICATED PRINT AREA */}
      <div id="print-area" className="hidden">
        <InvoicePreview invoice={invoice} />
      </div>
    </>
  );
};

// --- ROOT WRAPPERS ---

const App: React.FC = () => (
  <AuthProvider>
    <AppContent />
  </AuthProvider>
);

const AppContent: React.FC = () => {
  const { currentUser, isSubscribed } = useAuth();
  if (!currentUser) return <LoginPage />;
  if (!isSubscribed) return <SubscriptionPage />;
  return <Dashboard />;
};

export default App;