import React, { useState, useEffect } from 'react';
import {
  Share2, CheckCircle2, Clock, Save, Plus, Search, AlertCircle, Printer,
  FileText, List, Building, Info, FileDown, ShieldAlert, PackagePlus, Lock,
  HeartHandshake
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// --- LOGO COMPONENTS ---
const BcehsLogo = ({ className = "" }) => (
  <div className={`flex flex-col bg-white px-3 py-2 rounded-lg ${className}`}>
    <div className="flex items-center">
      <div className="text-3xl md:text-4xl font-black tracking-tighter flex items-center mr-3">
        <span className="text-[#1a2a56]">BC</span>
        <span className="text-[#9d312f]">EH</span>
        <span className="text-[#1a2a56]">S</span>
      </div>
      <div className="w-[2px] h-8 md:h-10 bg-[#9d312f] mr-3"></div>
      <div className="flex flex-col text-[#1a2a56] font-bold text-[10px] md:text-xs leading-none justify-center">
        <span>BC Emergency</span>
        <span className="mt-0.5">Health Services</span>
      </div>
    </div>
    <div className="text-[8px] md:text-[9px] text-[#58595b] mt-1 font-medium tracking-wide">Provincial Health Services Authority</div>
  </div>
);

const ConnectRecoverLogo = ({ className = "" }) => (
  <div className={`flex items-center gap-3 bg-white px-3 py-2 rounded-lg ${className}`}>
    <div className="flex flex-col items-end justify-center">
       <span className="text-lg md:text-xl font-black text-[#24245b] tracking-tight leading-none" style={{ fontFamily: 'Georgia, serif' }}>Connect and Recover</span>
       <span className="text-[9px] md:text-[10px] font-bold text-[#cc3333] mt-1">Your Path to Workplace Wellness</span>
    </div>
    <div className="flex items-center justify-center">
       <HeartHandshake className="w-8 h-8 md:w-10 md:h-10 text-[#cc3333]" fill="#cc3333" stroke="white" strokeWidth={1} />
    </div>
  </div>
);

export default function App() {
  // --- AUTH & SECURITY STATE ---
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState(false);

  const [activeTab, setActiveTab] = useState('log');
  const [user, setUser] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [loans, setLoans] = useState([]);
  const [stations, setStations] = useState(["245", "246", "250", "HQ"]);
  const [categories, setCategories] = useState(["Tents & Shelter", "Tables & Furniture", "Signage", "Giveaway Items", "Equipment"]);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // --- SIMULATE CONNECTION READY ---
  useEffect(() => {
    setUser({ ready: true });
  }, []);

  // --- DATA SYNC (initial fetch + realtime) ---
  useEffect(() => {
    if (!user) return;

    const fetchInventory = async () => {
      const { data } = await supabase.from('inventory').select('*').order('name');
      if (data) setInventory(data.map(row => ({
        id: row.id,
        name: row.name,
        category: row.category,
        totalQuantity: row.total_quantity,
        availableQuantity: row.available_quantity,
        location: row.location
      })));
    };

    const fetchLoans = async () => {
      const { data } = await supabase.from('loans').select('*');
      if (data) {
        const loanData = data.map(row => ({
          ...row.data,
          id: row.id,
          status: row.status,
          checkoutDate: row.checkout_date
        }));
        loanData.sort((a, b) => (b.checkoutDate || '').localeCompare(a.checkoutDate || ''));
        setLoans(loanData);
      }
    };

    const fetchSettings = async () => {
      const { data } = await supabase.from('settings').select('*');
      if (data) {
        data.forEach(row => {
          if (row.id === 'stations' && row.list) setStations(row.list);
          if (row.id === 'categories' && row.list) setCategories(row.list);
        });
      }
    };

    fetchInventory();
    fetchLoans();
    fetchSettings();

    const channel = supabase
      .channel('connect-recover-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'inventory' }, () => fetchInventory())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'loans' }, () => fetchLoans())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, () => fetchSettings())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // --- UTILS ---
  const handleShare = () => {
    setIsShareModalOpen(true);
  };

  const saveSettings = async (type, newList) => {
    try {
      await supabase.from('settings').upsert({ id: type, list: newList });
    } catch (e) { console.error("Error saving settings", e); }
  };

  // --- LOGIN LOGIC ---
  const handleLogin = (e) => {
    e.preventDefault();
    if (passwordInput === "BC3H$248X") {
      setIsUnlocked(true);
      setLoginError(false);
    } else {
      setLoginError(true);
    }
  };

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full border-t-8 border-[#002a5c]">
          <div className="flex flex-col items-center space-y-6 justify-center mb-8 w-full">
             <BcehsLogo className="shadow-md border border-slate-100" />
             <ConnectRecoverLogo className="shadow-md border border-slate-100" />
          </div>

          <h2 className="text-2xl font-black text-center text-[#002a5c] mb-2">Secure Access</h2>
          <p className="text-sm text-slate-500 mb-6 text-center">Enter the deployment password to access the Connect & Recover platform.</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#002a5c] focus:outline-none transition-all"
                  placeholder="Password"
                />
              </div>
              {loginError && <p className="text-red-500 text-xs mt-2 font-medium">Incorrect password. Please try again.</p>}
            </div>
            <button
              type="submit"
              className="w-full bg-[#002a5c] hover:bg-[#001733] text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center shadow-md"
            >
              Unlock Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans print:bg-white print:m-0 print:p-0">

      {/* HEADER SECTION (Hidden when printing) */}
      <header className="bg-[#002a5c] text-white shadow-lg print:hidden relative z-10 border-b-[6px] border-emerald-500">
        <div className="flex flex-col md:flex-row justify-between items-center px-4 md:px-8 py-4">

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-4 md:mb-0">
            <BcehsLogo className="shadow-md" />
            <ConnectRecoverLogo className="shadow-md" />
          </div>

          <div className="text-center flex-1 mx-4">
            <h2 className="text-2xl md:text-4xl font-black tracking-wide m-0 drop-shadow-md">CONNECT & RECOVER PROGRAM</h2>
            <p className="text-sm md:text-base uppercase tracking-[0.15em] text-sky-200 font-semibold m-0 bg-[#001f44] inline-block px-4 py-1 rounded-full mt-2 shadow-inner">
              Inventory Check-Out / Check-In Log
            </p>
          </div>

          <div className="hidden lg:block text-right">
            <p className="text-sm italic text-sky-100 m-0 leading-tight">Connecting with our communities.</p>
            <p className="text-sm italic font-bold text-white m-0 leading-tight">Recovering together.</p>
          </div>

        </div>

        {/* Status Bar */}
        <div className="bg-[#001733] px-8 py-2 flex justify-between items-center text-xs">
          <div className="flex items-center space-x-6">
             {user ? (
                <span className="text-emerald-400 flex items-center font-bold tracking-wider">
                  <CheckCircle2 className="w-4 h-4 mr-2" /> CLOUD SYNC: ACTIVE
                </span>
              ) : (
                <span className="text-amber-400 flex items-center font-bold tracking-wider">
                  <Clock className="w-4 h-4 mr-2 animate-pulse" /> CONNECTING TO SECURE CLOUD...
                </span>
              )}
          </div>
          <div className="flex space-x-4">
             <button onClick={() => window.print()} className="flex items-center text-slate-300 hover:text-white transition-colors font-bold uppercase tracking-wider bg-white/10 px-3 py-1 rounded">
               <Printer className="w-4 h-4 mr-2" /> Print Log
             </button>
             <button onClick={handleShare} className="flex items-center text-white hover:text-sky-300 transition-colors font-bold uppercase tracking-wider bg-[#004799] px-3 py-1 rounded shadow-sm border border-[#005cbf]">
               <Share2 className="w-4 h-4 mr-2" /> Share Access
             </button>
          </div>
        </div>
      </header>

      {/* TABS (Hidden when printing) */}
      <div className="bg-slate-200 pt-3 px-4 md:px-8 flex space-x-1 overflow-x-auto print:hidden shadow-inner border-b border-slate-300 sticky top-0 z-0">
        <TabButton active={activeTab === 'log'} onClick={() => setActiveTab('log')} label="CHECK-OUT / CHECK-IN LOG" icon={<FileText className="w-4 h-4 mr-2" />} color="blue" />
        <TabButton active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} label="INVENTORY LIST" icon={<List className="w-4 h-4 mr-2" />} color="slate" />
        <TabButton active={activeTab === 'categories'} onClick={() => setActiveTab('categories')} label="ITEM CATEGORIES" icon={<FileDown className="w-4 h-4 mr-2" />} color="slate" />
        <TabButton active={activeTab === 'stations'} onClick={() => setActiveTab('stations')} label="STATION LIST" icon={<Building className="w-4 h-4 mr-2" />} color="slate" />
        <TabButton active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} label="REPORTS / DASHBOARD" icon={<Search className="w-4 h-4 mr-2" />} color="slate" />
        <TabButton active={activeTab === 'instructions'} onClick={() => setActiveTab('instructions')} label="INSTRUCTIONS" icon={<Info className="w-4 h-4 mr-2" />} color="slate" />
      </div>

      {/* MAIN WORKSPACE */}
      <main className="p-4 md:p-8 w-full max-w-[1920px] mx-auto print:p-0">
        <div className="bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden print:shadow-none print:border-none print:rounded-none">
          {activeTab === 'log' && <UnifiedLogForm inventory={inventory} loans={loans} setLoans={setLoans} stations={stations} categories={categories} />}
          {activeTab === 'inventory' && <InventoryManager inventory={inventory} categories={categories} />}
          {activeTab === 'categories' && <ListManager title="Item Categories" list={categories} onSave={(l) => saveSettings('categories', l)} placeholder="e.g. Tents & Shelter" />}
          {activeTab === 'stations' && <ListManager title="Station List" list={stations} onSave={(l) => saveSettings('stations', l)} placeholder="e.g. 245" />}
          {activeTab === 'reports' && <ReportsDashboard loans={loans} />}
          {activeTab === 'instructions' && <Instructions />}
        </div>
      </main>

      {/* FOOTER BAR */}
      <footer className="w-full bg-[#001733] text-slate-300 text-xs py-3 px-8 flex flex-col md:flex-row justify-between items-center z-50 print:hidden mt-8">
         <div className="flex items-center font-medium"><ShieldAlert className="w-4 h-4 mr-2 text-amber-500"/> CONFIDENTIAL – For internal use only.</div>
         <div className="font-bold text-white tracking-wider my-2 md:my-0">Thank you for helping us care for our communities.</div>
         <div className="font-medium text-emerald-400">Connect & Recover Program Platform</div>
      </footer>

      {/* SHARE MODAL */}
      {isShareModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-[100] p-4 print:hidden backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-lg w-full border-t-4 border-[#004799]">
            <h3 className="text-xl font-black text-[#003366] mb-3 flex items-center">
              <Share2 className="w-6 h-6 mr-2" /> Deploying & Sharing
            </h3>

            <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-4">
              <h4 className="font-bold text-red-800 text-sm mb-1 flex items-center">
                 <AlertCircle className="w-4 h-4 mr-1" /> Why browser links give a "404 Error"
              </h4>
              <p className="text-red-700 text-xs leading-relaxed">
                The web address at the top of your screen is tied to your private AI workspace. If you send that link to a colleague, they will get a <strong>404 Not Found</strong> error because they don't have access to your account.
              </p>
            </div>

            <div className="bg-sky-50 border border-sky-200 p-4 rounded-lg mb-6">
              <p className="font-bold text-[#003366] text-sm mb-2">
                To use this app in the real world with your team:
              </p>
              <ol className="list-decimal pl-5 text-sm text-[#003366] space-y-2">
                <li>Use the <strong>Export</strong> or download button in this chat interface to save the code files.</li>
                <li>Deploy the code using a web host like <strong>Vercel</strong>, <strong>Netlify</strong>, or <strong>Firebase Hosting</strong>.</li>
                <li>Your host will provide a real, public URL (e.g., <code>bc-ambulance.vercel.app</code>) that you can safely share with anyone!</li>
              </ol>
            </div>

            <div className="flex justify-end">
              <button onClick={() => setIsShareModalOpen(false)} className="bg-[#004799] hover:bg-[#003366] text-white px-6 py-2 rounded font-bold transition-colors shadow-sm">
                Got it, thanks!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- SUB-COMPONENTS ---

function TabButton({ active, onClick, label, icon, color }) {
  const activeClasses = color === 'blue'
    ? 'bg-[#004799] text-white border-[#004799] shadow-md'
    : 'bg-slate-700 text-white border-slate-700 shadow-md';
  const inactiveClasses = 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50 hover:text-[#004799]';

  return (
    <button
      onClick={onClick}
      className={`flex items-center py-2.5 px-5 font-bold text-xs uppercase rounded-t-lg border-t border-l border-r transition-all whitespace-nowrap min-w-max ${
        active ? activeClasses : inactiveClasses
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

// ----------------------------------------------------------------------
// 1. THE UNIFIED LOG FORM (High-fidelity match to the image)
// ----------------------------------------------------------------------
function UnifiedLogForm({ inventory, loans, setLoans, stations, categories }) {
  const [activeLoanId, setActiveLoanId] = useState('NEW');

  const initialForm = {
    transactionType: 'Check-Out',
    dateOfTransaction: new Date().toISOString().split('T')[0],
    eventName: '',
    eventDateStart: '',
    eventDateEnd: '',
    returnDueDate: '',
    department: 'Connect & Recover Program',
    pickupMethod: 'Pick-Up by Borrower',
    stationBorrowing: '',
    departmentUnit: 'Operations',
    contactName: '',
    positionTitle: '',
    phone: '',
    email: '',
    items: [],
    notes: '',
    borrowerSignature: '',
    borrowerDate: new Date().toISOString().split('T')[0],
    crStaffSignature: '',
    crStaffDate: new Date().toISOString().split('T')[0],
    returnedBy: '',
    returnedDate: '',
    receivedBy: '',
    receivedDate: '',
    conditionVerified: false,
    issuesNoted: false,
    storedBy: '',
    storedDate: '',
    storageLocation: '',
    storageComments: ''
  };

  const [formData, setFormData] = useState(initialForm);

  useEffect(() => {
    if (activeLoanId === 'NEW') {
      setFormData(initialForm);
    } else {
      const loan = loans.find(l => l.id === activeLoanId);
      if (loan) setFormData({ ...initialForm, ...loan, transactionType: loan.status === 'Returned' ? 'Completed' : 'Check-In' });
    }
  }, [activeLoanId]);

  const handleChange = (field, value) => setFormData(prev => ({...prev, [field]: value}));

  const handleSaveTransaction = async () => {
    try {
      const isNew = activeLoanId === 'NEW';
      const id = isNew ? `CO-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}` : activeLoanId;

      let finalStatus = isNew ? 'Active' : 'Returned';

      // Basic Validation
      if (!formData.contactName || !formData.stationBorrowing) return alert("Please fill in Borrower Contact Name and Station.");
      if (formData.items.length === 0) return alert("Please add at least one item to check out.");
      if (!isNew && !formData.conditionVerified) return alert("You must verify condition before saving a Check-In.");

      const saveData = { ...formData, id, status: finalStatus, checkoutDate: formData.dateOfTransaction };

      await supabase.from('loans').upsert({
        id,
        status: finalStatus,
        checkout_date: formData.dateOfTransaction,
        data: saveData
      });

      // Manage Inventory Quantities
      for (const item of formData.items) {
        const invItem = inventory.find(i => i.id === item.itemId);
        if (invItem) {
          const newQty = isNew
            ? invItem.availableQuantity - Number(item.quantityOut)
            : invItem.availableQuantity + (parseInt(item.quantityReturned) || parseInt(item.quantityOut));

          await supabase.from('inventory').upsert({
            id: invItem.id,
            name: invItem.name,
            category: invItem.category,
            total_quantity: invItem.totalQuantity,
            available_quantity: newQty,
            location: invItem.location
          });
        }
      }

      alert(isNew ? `Check-Out Saved Successfully! ID: ${id}` : `Check-In Completed Successfully!`);
      if (isNew) setActiveLoanId('NEW');
    } catch (err) {
      console.error(err);
      alert("Error saving transaction.");
    }
  };

  const isCheckInMode = activeLoanId !== 'NEW';
  const isLocked = formData.transactionType === 'Completed';

  return (
    <div className="bg-white text-xs lg:text-sm font-sans">

      {/* TOP CONTROLS (Hidden during print) */}
      <div className="bg-slate-100 p-4 border-b border-slate-300 flex flex-wrap justify-between items-center gap-4 print:hidden rounded-t-xl">
         <div className="flex items-center space-x-4 bg-white p-2 rounded-lg border border-slate-300 shadow-sm flex-1 max-w-xl">
            <label className="font-black text-[#003366] whitespace-nowrap">ACTIVE RECORD:</label>
            <select
               className="border-none bg-slate-50 p-2 rounded-md font-mono text-sm w-full focus:ring-2 focus:ring-[#003366] text-slate-700 font-bold cursor-pointer"
               value={activeLoanId}
               onChange={(e) => setActiveLoanId(e.target.value)}
            >
               <option value="NEW">✨ CREATE NEW CHECK-OUT</option>
               <optgroup label="Active Loans Awaiting Check-In">
                  {loans.filter(l => l.status === 'Active').map(l => (
                     <option key={l.id} value={l.id}>🔄 {l.id} - {l.contactName}</option>
                  ))}
               </optgroup>
               <optgroup label="Past History (View Only)">
                  {loans.filter(l => l.status === 'Returned').map(l => (
                     <option key={l.id} value={l.id}>✅ {l.id} - {l.contactName}</option>
                  ))}
               </optgroup>
            </select>
         </div>
         <button
            onClick={handleSaveTransaction}
            disabled={isLocked}
            className={`px-8 py-3 font-black text-white rounded-lg shadow-md transition-all flex items-center tracking-wider uppercase ${
               isLocked ? 'bg-slate-400 cursor-not-allowed opacity-70' :
               isCheckInMode ? 'bg-[#1b5e20] hover:bg-[#124015] hover:shadow-lg' : 'bg-[#004799] hover:bg-[#003366] hover:shadow-lg'
            }`}
         >
            <Save className="w-5 h-5 mr-2" />
            {isLocked ? 'RECORD LOCKED' : isCheckInMode ? 'SAVE CHECK-IN DATA' : 'SAVE & PROCESS CHECK-OUT'}
         </button>
      </div>

      {/* PRINT HEADER */}
      <div className="hidden print:flex justify-between items-center border-b-4 border-[#003366] pb-4 mb-6">
        <div>
           <BcehsLogo className="scale-75 origin-top-left" />
           <p className="font-bold text-[#1b5e20] mt-2">CONNECT & RECOVER PROGRAM</p>
        </div>
        <div className="text-right">
           <h1 className="text-xl font-bold uppercase">Inventory Check-Out / Check-In Log</h1>
           <p className="font-mono text-slate-500">{activeLoanId === 'NEW' ? 'DRAFT' : activeLoanId}</p>
        </div>
      </div>

      {/* DASHBOARD GRID LAYOUT */}
      <div className="p-4 md:p-6 grid grid-cols-12 gap-6 bg-[#f8f9fa]">

        {/* ========================================= */}
        {/* COLUMN 1: HOW TO USE & BORROWER INFO      */}
        {/* ========================================= */}
        <div className="col-span-12 xl:col-span-3 flex flex-col space-y-6">

          {/* How to use */}
          <div className="border-2 border-[#003366] bg-white rounded-lg overflow-hidden shadow-sm flex-1 print:hidden">
            <div className="bg-[#003366]/5 text-[#003366] font-black text-sm px-4 py-2 border-b-2 border-[#003366] uppercase tracking-wider flex items-center">
              <Info className="w-4 h-4 mr-2" /> HOW TO USE THIS FORM
            </div>
            <div className="p-4 text-xs space-y-3 font-medium text-slate-700">
              <div className="flex"><span className="bg-[#003366] text-white rounded-full w-5 h-5 flex items-center justify-center mr-3 shrink-0 shadow-sm font-bold">1</span> Select "Check-Out" or load active loan.</div>
              <div className="flex"><span className="bg-[#003366] text-white rounded-full w-5 h-5 flex items-center justify-center mr-3 shrink-0 shadow-sm font-bold">2</span> Fill in all required fields in sections.</div>
              <div className="flex"><span className="bg-[#003366] text-white rounded-full w-5 h-5 flex items-center justify-center mr-3 shrink-0 shadow-sm font-bold">3</span> Add items to the Item List table.</div>
              <div className="flex"><span className="bg-[#003366] text-white rounded-full w-5 h-5 flex items-center justify-center mr-3 shrink-0 shadow-sm font-bold">4</span> Obtain all typed signatures.</div>
              <div className="flex"><span className="bg-[#003366] text-white rounded-full w-5 h-5 flex items-center justify-center mr-3 shrink-0 shadow-sm font-bold">5</span> Inventory updates automatically on save.</div>
              <div className="mt-6 font-black text-[#003366] bg-blue-50 p-2 rounded text-center border border-blue-100">All fields with * are required.</div>
            </div>
          </div>

          {/* Borrower Info */}
          <div className="border border-slate-300 bg-white rounded-lg overflow-hidden shadow-sm">
            <div className="bg-[#003366] text-white font-black text-sm px-4 py-2 uppercase tracking-widest text-center shadow-sm">
              BORROWER INFORMATION
            </div>
            <div className="p-2 space-y-1">
              <FieldRow label="Station Borrowing From *" value={formData.stationBorrowing} onChange={(v) => handleChange('stationBorrowing', v)} type="select" options={stations} readOnly={isCheckInMode} />
              <FieldRow label="Department / Unit *" value={formData.departmentUnit} onChange={(v) => handleChange('departmentUnit', v)} type="select" options={['Operations', 'Public Education', 'Special Ops', 'Training', 'Other']} readOnly={isCheckInMode} />
              <FieldRow label="Contact Name *" value={formData.contactName} onChange={(v) => handleChange('contactName', v)} readOnly={isCheckInMode} />
              <FieldRow label="Position / Title" value={formData.positionTitle} onChange={(v) => handleChange('positionTitle', v)} readOnly={isCheckInMode} />
              <FieldRow label="Phone *" value={formData.phone} onChange={(v) => handleChange('phone', v)} readOnly={isCheckInMode} />
              <FieldRow label="Email *" value={formData.email} onChange={(v) => handleChange('email', v)} readOnly={isCheckInMode} />
            </div>
          </div>
        </div>

        {/* ========================================= */}
        {/* COLUMN 2 & 3: MAIN DATA AREA              */}
        {/* ========================================= */}
        <div className="col-span-12 xl:col-span-9 flex flex-col space-y-6">

          <div className="grid grid-cols-12 gap-6">

            {/* Transaction Information */}
            <div className="col-span-12 lg:col-span-7 xl:col-span-8 border border-slate-300 bg-white rounded-lg overflow-hidden shadow-sm">
              <div className="bg-[#003366] text-white font-black text-sm px-4 py-2 uppercase tracking-widest text-center shadow-sm">
                TRANSACTION INFORMATION
              </div>
              <div className="p-2 bg-slate-50">
                <FieldRow label="Transaction Type *" value={formData.transactionType} readOnly={true} bg="bg-white font-bold" />
                <FieldRow label="Transaction ID" value={activeLoanId === 'NEW' ? 'AUTO-GENERATED ON SAVE' : activeLoanId} readOnly={true} bg="bg-slate-200 text-slate-500 font-mono font-bold" />
                <FieldRow label="Date of Transaction *" value={formData.dateOfTransaction} onChange={(v) => handleChange('dateOfTransaction', v)} type="date" readOnly={isCheckInMode} />
                <FieldRow label="Event Name / Purpose *" value={formData.eventName} onChange={(v) => handleChange('eventName', v)} readOnly={isCheckInMode} />
                <div className="flex border-b border-slate-200 mb-1 pb-1 items-center hover:bg-slate-100 transition-colors rounded p-1">
                  <div className="w-2/5 md:w-1/3 text-xs font-bold text-[#003366] px-2 text-right tracking-wide">Event Date(s)</div>
                  <div className="w-3/5 md:w-2/3 flex items-center px-2 space-x-3">
                     <input type="date" className="border border-slate-300 p-1.5 w-full rounded focus:ring-2 focus:ring-[#003366] outline-none" value={formData.eventDateStart} onChange={(e) => handleChange('eventDateStart', e.target.value)} readOnly={isCheckInMode} />
                     <span className="font-bold text-slate-400">to</span>
                     <input type="date" className="border border-slate-300 p-1.5 w-full rounded focus:ring-2 focus:ring-[#003366] outline-none" value={formData.eventDateEnd} onChange={(e) => handleChange('eventDateEnd', e.target.value)} readOnly={isCheckInMode} />
                  </div>
                </div>
                <div className="flex border-b border-slate-200 mb-1 pb-1 items-center bg-red-50 rounded p-1">
                  <div className="w-2/5 md:w-1/3 text-xs font-bold text-red-800 px-2 text-right tracking-wide">Return Due Date *</div>
                  <div className="w-3/5 md:w-2/3 flex flex-col md:flex-row md:items-center px-2 md:space-x-4">
                     <input type="date" className="border-2 border-red-300 p-1.5 w-full md:w-1/2 rounded focus:ring-2 focus:ring-red-500 outline-none font-bold text-red-700 bg-white" value={formData.returnDueDate} onChange={(e) => handleChange('returnDueDate', e.target.value)} readOnly={isCheckInMode} />
                     <span className="text-red-600 font-bold text-[10px] md:text-xs italic mt-1 md:mt-0">Items must be returned by this date.</span>
                  </div>
                </div>
                <FieldRow label="Department Borrowing From *" value={formData.department} onChange={(v) => handleChange('department', v)} type="select" options={['Connect & Recover Program']} readOnly={isCheckInMode} />
                <FieldRow label="Pick-Up / Drop-Off Method *" value={formData.pickupMethod} onChange={(v) => handleChange('pickupMethod', v)} type="select" options={['Pick-Up by Borrower', 'Delivered by CR Staff', 'Courier', 'Other']} readOnly={isCheckInMode} />
              </div>
            </div>

            {/* Reminders & Notes */}
            <div className="col-span-12 lg:col-span-5 xl:col-span-4 flex flex-col space-y-4">

              <div className="border border-[#fbc02d] bg-[#fffde7] rounded-lg overflow-hidden shadow-sm flex-1">
                <div className="bg-[#fbc02d]/20 text-[#e65100] font-black text-sm px-4 py-2 text-center uppercase border-b border-[#fbc02d] tracking-widest">
                  IMPORTANT REMINDERS
                </div>
                <div className="p-4 text-xs space-y-3 font-medium text-slate-800">
                  {[
                    "Items are the property of BC Ambulance - Connect & Recover Program.",
                    "All items must be returned in the same condition as received.",
                    "Report any damage or missing items immediately.",
                    "Ensure items are clean, dry, and ready for return.",
                    "Late returns may affect future borrowing privileges."
                  ].map((text, i) => (
                    <div key={i} className="flex items-start">
                      <div className="border border-[#fbc02d] bg-white w-4 h-4 mt-0.5 mr-3 flex items-center justify-center text-xs font-bold text-[#e65100] rounded-sm shrink-0">✓</div>
                      <span className="leading-tight">{text}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-[#81c784] bg-[#f1f8e9] rounded-lg overflow-hidden shadow-sm h-32 flex flex-col">
                <div className="bg-[#81c784]/20 text-[#2e7d32] font-black text-sm px-4 py-2 text-center uppercase border-b border-[#81c784] tracking-widest">
                  NOTES / SPECIAL INSTRUCTIONS
                </div>
                <textarea
                  className="w-full flex-1 p-3 bg-transparent resize-none border-none focus:ring-0 text-sm text-slate-700 outline-none placeholder:text-emerald-700/40"
                  placeholder="e.g. Please ensure BBQ is cleaned and propane tank is full upon return..."
                  value={formData.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                />
              </div>

            </div>
          </div>

          {/* ========================================= */}
          {/* ITEMS TABLE                               */}
          {/* ========================================= */}
          <div className="border border-slate-300 bg-white rounded-lg overflow-hidden shadow-sm flex-1 flex flex-col min-h-[300px]">

             <div className="bg-[#003366] text-white font-black text-sm px-4 py-2 uppercase tracking-widest flex flex-col md:flex-row justify-between items-center shadow-sm gap-2">
               <span>ITEMS CHECKED OUT / RETURNED</span>
               {!isCheckInMode && !isLocked && (
                 <select
                    className="text-slate-800 text-xs px-3 py-1.5 rounded font-bold w-full md:w-64 cursor-pointer outline-none focus:ring-2 ring-emerald-400"
                    onChange={(e) => {
                       if(!e.target.value) return;
                       const item = inventory.find(i => i.id === e.target.value);
                       if(item && !formData.items.find(i => i.itemId === item.id)) {
                          handleChange('items', [...formData.items, { itemId: item.id, itemDesc: item.name, category: item.category, quantityOut: 1, quantityReturned: '', condition: 'Good', notes: '' }]);
                       }
                       e.target.value = "";
                    }}
                 >
                    <option value="">➕ ADD ITEM FROM INVENTORY</option>
                    {inventory.filter(i => i.availableQuantity > 0).map(i => (
                       <option key={i.id} value={i.id}>{i.name} ({i.availableQuantity} avail)</option>
                    ))}
                 </select>
               )}
             </div>

             <div className="overflow-x-auto p-1">
               <table className="w-full text-left border-collapse whitespace-nowrap">
                  <thead>
                     <tr className="bg-slate-100 text-[#003366] text-xs text-center border-b-2 border-slate-300">
                        <th className="p-2 border-r border-slate-300 font-bold uppercase tracking-wider">Item ID</th>
                        <th className="p-2 border-r border-slate-300 font-bold uppercase tracking-wider">Item Description</th>
                        <th className="p-2 border-r border-slate-300 font-bold uppercase tracking-wider hidden md:table-cell">Category</th>
                        <th className="p-2 border-r border-slate-300 font-bold uppercase tracking-wider">Qty<br/>Out</th>
                        <th className="p-2 border-r border-slate-300 font-bold uppercase tracking-wider bg-[#e8f5e9] text-[#1b5e20]">Qty<br/>In</th>
                        <th className="p-2 border-r border-slate-300 font-bold uppercase tracking-wider bg-[#e8f5e9] text-[#1b5e20]">Condition<br/>(Return)</th>
                        <th className="p-2 font-bold uppercase tracking-wider text-left pl-4">Notes / Damage</th>
                        {!isCheckInMode && !isLocked && <th className="p-2 print:hidden"></th>}
                     </tr>
                  </thead>
                  <tbody>
                     {formData.items.length === 0 ? (
                        <tr>
                           <td colSpan="8" className="p-12 text-center text-slate-400 font-medium bg-slate-50 border-b border-slate-200">
                              <PackagePlus className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                              No items added. Use the dropdown above to select inventory items.
                           </td>
                        </tr>
                     ) : (
                        formData.items.map((row, index) => (
                           <tr key={index} className="border-b border-slate-200 text-sm hover:bg-slate-50 transition-colors">
                              <td className="p-1.5 border-r border-slate-300 text-slate-500 font-mono text-center text-xs">{(row.itemId || '').slice(-6)}</td>
                              <td className="p-1.5 border-r border-slate-300 font-bold text-[#003366] px-3">{row.itemDesc}</td>
                              <td className="p-1.5 border-r border-slate-300 text-slate-600 px-3 text-xs hidden md:table-cell">{row.category}</td>
                              <td className="p-1.5 border-r border-slate-300 text-center">
                                 {isCheckInMode || isLocked ? (
                                    <span className="font-black text-lg text-[#003366]">{row.quantityOut}</span>
                                 ) : (
                                    <input type="number" min="1" className="w-16 border border-slate-300 p-1 rounded text-center focus:ring-2 focus:ring-[#003366] font-bold"
                                       value={row.quantityOut}
                                       onChange={(e) => {
                                          const newItems = [...formData.items];
                                          newItems[index].quantityOut = e.target.value;
                                          handleChange('items', newItems);
                                       }}
                                    />
                                 )}
                              </td>
                              <td className="p-1.5 border-r border-slate-300 text-center bg-[#f1f8f1]">
                                 <input type="number" min="0" className={`w-16 border p-1 rounded text-center font-bold ${isCheckInMode && !isLocked ? 'border-[#81c784] bg-white text-[#1b5e20] shadow-inner focus:ring-2 focus:ring-[#1b5e20]' : 'border-transparent bg-transparent text-slate-400'}`}
                                    value={row.quantityReturned}
                                    readOnly={!isCheckInMode || isLocked}
                                    placeholder={isCheckInMode ? "0" : "-"}
                                    onChange={(e) => {
                                       const newItems = [...formData.items];
                                       newItems[index].quantityReturned = e.target.value;
                                       handleChange('items', newItems);
                                    }}
                                 />
                              </td>
                              <td className="p-1.5 border-r border-slate-300 bg-[#f1f8f1]">
                                 <select className={`w-full border p-1.5 rounded font-medium text-xs ${isCheckInMode && !isLocked ? 'border-[#81c784] bg-white text-slate-800 shadow-inner' : 'border-transparent bg-transparent text-slate-400 appearance-none'}`}
                                    value={row.condition}
                                    disabled={!isCheckInMode || isLocked}
                                    onChange={(e) => {
                                       const newItems = [...formData.items];
                                       newItems[index].condition = e.target.value;
                                       handleChange('items', newItems);
                                    }}
                                 >
                                    <option>Good</option>
                                    <option>Minor Damage</option>
                                    <option>Damage - Needs Repair</option>
                                    <option>Missing</option>
                                 </select>
                              </td>
                              <td className="p-1.5 border-r border-slate-300 bg-white">
                                 <input type="text" className={`w-full border-none rounded p-1.5 text-xs bg-transparent focus:ring-2 ${isCheckInMode ? 'focus:ring-[#1b5e20]' : 'focus:ring-[#003366]'}`} placeholder="Type notes..."
                                    value={row.notes}
                                    readOnly={isLocked}
                                    onChange={(e) => {
                                       const newItems = [...formData.items];
                                       newItems[index].notes = e.target.value;
                                       handleChange('items', newItems);
                                    }}
                                 />
                              </td>
                              {!isCheckInMode && !isLocked && (
                                 <td className="p-1.5 text-center print:hidden">
                                    <button onClick={() => handleChange('items', formData.items.filter((_, i) => i !== index))}
                                            className="text-red-500 font-bold p-1 hover:bg-red-50 rounded-full transition-colors w-7 h-7 flex items-center justify-center">
                                      &times;
                                    </button>
                                 </td>
                              )}
                           </tr>
                        ))
                     )}
                     {/* Padding rows */}
                     {Array.from({length: Math.max(0, 5 - formData.items.length)}).map((_, i) => (
                        <tr key={`empty-${i}`} className="border-b border-slate-100 h-10">
                           <td className="border-r border-slate-100"></td><td className="border-r border-slate-100"></td><td className="border-r border-slate-100 hidden md:table-cell"></td><td className="border-r border-slate-100"></td><td className="border-r border-slate-100 bg-[#f9fbf9]"></td><td className="border-r border-slate-100 bg-[#f9fbf9]"></td><td></td>{!isCheckInMode && !isLocked && <td></td>}
                        </tr>
                     ))}
                  </tbody>
               </table>
             </div>
          </div>
        </div>

        {/* ========================================= */}
        {/* BOTTOM ROW: SIGNATURES & INTERNAL         */}
        {/* ========================================= */}
        <div className="col-span-12 grid grid-cols-1 lg:grid-cols-3 gap-6 mt-2">

          {/* Check-Out Signatures */}
          <div className="border border-[#003366] bg-white rounded-lg overflow-hidden shadow-sm">
            <div className="bg-[#003366] text-white font-black text-xs px-4 py-2 uppercase tracking-widest">
              CHECK-OUT SIGNATURES <span className="font-normal normal-case text-sky-200 ml-1">(At Time of Pick-Up)</span>
            </div>
            <div className="p-4 space-y-4">
               <SignatureRow label="Borrower Signature *" value={formData.borrowerSignature} date={formData.borrowerDate}
                  onChange={(v) => handleChange('borrowerSignature', v)} onDateChange={(v) => handleChange('borrowerDate', v)} readOnly={isCheckInMode || isLocked} color="#003366" />
               <SignatureRow label="CR Program Staff *" value={formData.crStaffSignature} date={formData.crStaffDate}
                  onChange={(v) => handleChange('crStaffSignature', v)} onDateChange={(v) => handleChange('crStaffDate', v)} readOnly={isCheckInMode || isLocked} color="#003366" />
            </div>
          </div>

          {/* Check-In Signatures */}
          <div className={`border border-[#1b5e20] rounded-lg overflow-hidden shadow-sm transition-all ${!isCheckInMode ? 'bg-slate-50 opacity-60 grayscale-[50%] pointer-events-none' : 'bg-white'}`}>
            <div className="bg-[#1b5e20] text-white font-black text-xs px-4 py-2 uppercase tracking-widest">
              CHECK-IN SIGNATURES <span className="font-normal normal-case text-emerald-200 ml-1">(At Time of Return)</span>
            </div>
            <div className="p-4 space-y-4">
               <SignatureRow label="Returned By *" value={formData.returnedBy} date={formData.returnedDate}
                  onChange={(v) => handleChange('returnedBy', v)} onDateChange={(v) => handleChange('returnedDate', v)} readOnly={isLocked} color="#1b5e20" />
               <SignatureRow label="Inventory Checked By *" value={formData.receivedBy} date={formData.receivedDate}
                  onChange={(v) => handleChange('receivedBy', v)} onDateChange={(v) => handleChange('receivedDate', v)} readOnly={isLocked} color="#1b5e20" />

               <div className="flex flex-wrap items-center pt-2 mt-2 border-t border-slate-200">
                  <span className="font-bold mr-4 text-[#1b5e20] text-sm">Condition Verified</span>
                  <label className="flex items-center mr-6 cursor-pointer font-medium hover:text-[#1b5e20] transition-colors"><input type="checkbox" className="mr-2 w-4 h-4 accent-[#1b5e20]" checked={formData.conditionVerified} onChange={(e) => handleChange('conditionVerified', e.target.checked)} disabled={isLocked} /> All Good</label>
                  <label className="flex items-center cursor-pointer font-medium text-amber-700 hover:text-amber-900 transition-colors"><input type="checkbox" className="mr-2 w-4 h-4 accent-amber-600" checked={formData.issuesNoted} onChange={(e) => handleChange('issuesNoted', e.target.checked)} disabled={isLocked} /> Issues Noted</label>
               </div>
            </div>
          </div>

          {/* Internal Use */}
          <div className={`border border-[#4a148c] rounded-lg overflow-hidden shadow-sm transition-all ${!isCheckInMode ? 'bg-slate-50 opacity-60 grayscale-[50%] pointer-events-none' : 'bg-white'}`}>
            <div className="bg-[#4a148c] text-white font-black text-xs px-4 py-2 uppercase tracking-widest">
              INTERNAL USE <span className="font-normal normal-case text-purple-200 ml-1">- RECEIPT & STORAGE</span>
            </div>
            <div className="p-4 space-y-4">
               <SignatureRow label="Received & Stored By *" value={formData.storedBy} date={formData.storedDate}
                  onChange={(v) => handleChange('storedBy', v)} onDateChange={(v) => handleChange('storedDate', v)} readOnly={isLocked} color="#4a148c" />

               <div className="flex flex-col border-t border-slate-200 pt-3">
                  <label className="font-bold text-[#4a148c] mb-1">Storage Location *</label>
                  <input type="text" className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-[#4a148c] outline-none" value={formData.storageLocation} onChange={(e) => handleChange('storageLocation', e.target.value)} placeholder="e.g. Stockroom A - Shelf 2" readOnly={isLocked} />
               </div>

               <div className="flex flex-col">
                  <label className="font-bold text-[#4a148c] mb-1">Comments</label>
                  <input type="text" className="w-full p-2 border border-slate-300 rounded bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#4a148c] outline-none" value={formData.storageComments} onChange={(e) => handleChange('storageComments', e.target.value)} placeholder="All items returned and stored." readOnly={isLocked} />
               </div>
            </div>
          </div>

        </div>

        {/* Legends */}
        <div className="col-span-12 flex flex-wrap justify-end gap-4 mt-4 print:mt-8">
           <div className="border border-slate-300 bg-white rounded-full text-[10px] md:text-xs uppercase tracking-wider px-4 py-1.5 flex items-center shadow-sm">
              <span className="font-bold mr-3 text-slate-500">Condition Key:</span>
              <div className="w-3 h-3 bg-[#81c784] rounded-sm mr-1.5 shadow-inner"></div><span className="mr-3 font-medium">Good</span>
              <div className="w-3 h-3 bg-[#ffd54f] rounded-sm mr-1.5 shadow-inner"></div><span className="mr-3 font-medium">Minor Dmg</span>
              <div className="w-3 h-3 bg-[#e57373] rounded-sm mr-1.5 shadow-inner"></div><span className="mr-3 font-medium">Dmg/Repair</span>
              <div className="w-3 h-3 bg-[#8d6e63] rounded-sm mr-1.5 shadow-inner"></div><span className="font-medium">Missing</span>
           </div>
           <div className="border border-slate-300 bg-white rounded-full text-[10px] md:text-xs uppercase tracking-wider px-4 py-1.5 flex items-center shadow-sm">
              <span className="font-bold mr-3 text-slate-500">Status Key:</span>
              <div className="w-3 h-3 bg-[#004799] rounded-sm mr-1.5 shadow-inner"></div><span className="mr-3 font-medium">Checked Out</span>
              <div className="w-3 h-3 bg-[#1b5e20] rounded-sm mr-1.5 shadow-inner"></div><span className="font-medium">Returned</span>
           </div>
        </div>

      </div>
    </div>
  );
}

// Reusable Form Row Component
function FieldRow({ label, value, onChange, type="text", options=[], readOnly=false, bg="bg-white hover:bg-slate-50" }) {
  const isRequired = label.includes('*');
  return (
    <div className={`flex border-b border-slate-200 p-1.5 items-center transition-colors rounded ${bg}`}>
      <div className={`w-2/5 md:w-1/3 text-xs font-bold px-2 text-right tracking-wide ${isRequired ? 'text-[#003366]' : 'text-slate-600'}`}>{label}</div>
      <div className="w-3/5 md:w-2/3 px-2">
        {type === 'select' ? (
          <select className="border border-slate-300 rounded p-1.5 w-full text-xs focus:ring-2 focus:ring-[#003366] outline-none shadow-sm cursor-pointer disabled:bg-slate-100 disabled:cursor-not-allowed" value={value} onChange={(e) => onChange(e.target.value)} disabled={readOnly}>
            <option value="">- Select -</option>
            {options.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        ) : (
          <input
            type={type}
            className="border border-slate-300 rounded p-1.5 w-full text-xs focus:ring-2 focus:ring-[#003366] outline-none shadow-sm read-only:bg-slate-100 read-only:cursor-not-allowed"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            readOnly={readOnly}
          />
        )}
      </div>
    </div>
  );
}

// Reusable Signature Row Component
function SignatureRow({ label, value, date, onChange, onDateChange, readOnly, color }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end gap-2">
      <div className="flex-1">
        <label className="text-xs font-bold mb-1 block" style={{color: color}}>{label}</label>
        <input type="text" className="w-full font-serif text-lg p-1.5 border-b-2 bg-slate-50 focus:bg-white outline-none transition-colors read-only:bg-slate-100" style={{borderColor: color}} value={value} onChange={(e) => onChange(e.target.value)} readOnly={readOnly} placeholder="Type Digital Signature" />
      </div>
      <div className="w-full md:w-32">
        <label className="text-[10px] font-bold text-slate-500 mb-1 block uppercase tracking-wider">Date</label>
        <input type="date" className="w-full text-sm p-1.5 border border-slate-300 rounded outline-none read-only:bg-slate-100" value={date} onChange={(e) => onDateChange(e.target.value)} readOnly={readOnly} />
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------
// 2. INVENTORY MANAGER
// ----------------------------------------------------------------------
function InventoryManager({ inventory, categories }) {
  const [newItem, setNewItem] = useState({ name: '', category: categories[0] || '', totalQuantity: 1, location: '' });

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newItem.name || newItem.totalQuantity < 1) return;
    const id = `EQP-${Date.now().toString().slice(-6)}`;
    try {
      await supabase.from('inventory').upsert({
        id,
        name: newItem.name,
        category: newItem.category,
        total_quantity: newItem.totalQuantity,
        available_quantity: newItem.totalQuantity,
        location: newItem.location
      });
      setNewItem({ ...newItem, name: '', totalQuantity: 1, location: '' });
    } catch (err) { alert("Failed to save item."); }
  };

  const handleDelete = async (id) => {
    if(confirm("Are you sure you want to delete this item?")) {
      await supabase.from('inventory').delete().eq('id', id);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center mb-6">
        <div className="bg-[#003366] w-2 h-8 mr-3 rounded-full"></div>
        <h2 className="text-2xl font-black text-slate-800">Master Inventory</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* ADD FORM */}
        <div className="border border-slate-200 bg-slate-50 p-6 rounded-xl shadow-sm h-fit">
          <h3 className="font-bold text-[#003366] mb-5 border-b border-slate-200 pb-3 flex items-center">
            <Plus className="w-5 h-5 mr-2" /> Add New Equipment
          </h3>
          <form onSubmit={handleAddItem} className="space-y-4">
            <div>
               <label className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 block">Item Name / Desc</label>
               <input type="text" required value={newItem.name} onChange={(e) => setNewItem({...newItem, name: e.target.value})} className="w-full border border-slate-300 rounded p-2 text-sm focus:ring-2 focus:ring-[#003366] outline-none" />
            </div>
            <div>
               <label className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 block">Category</label>
               <select value={newItem.category} onChange={(e) => setNewItem({...newItem, category: e.target.value})} className="w-full border border-slate-300 rounded p-2 text-sm focus:ring-2 focus:ring-[#003366] outline-none bg-white">
                 {categories.map(c => <option key={c} value={c}>{c}</option>)}
               </select>
            </div>
            <div>
               <label className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 block">Total Quantity Owned</label>
               <input type="number" min="1" required value={newItem.totalQuantity} onChange={(e) => setNewItem({...newItem, totalQuantity: parseInt(e.target.value)})} className="w-full border border-slate-300 rounded p-2 text-sm focus:ring-2 focus:ring-[#003366] outline-none" />
            </div>
            <div>
               <label className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 block">Default Location</label>
               <input type="text" value={newItem.location} onChange={(e) => setNewItem({...newItem, location: e.target.value})} placeholder="e.g. Shelf A" className="w-full border border-slate-300 rounded p-2 text-sm focus:ring-2 focus:ring-[#003366] outline-none" />
            </div>
            <button type="submit" className="w-full bg-[#1b5e20] hover:bg-[#124015] text-white font-bold py-3 rounded mt-4 transition-colors shadow-sm">
              ADD TO DATABASE
            </button>
          </form>
        </div>

        {/* TABLE */}
        <div className="lg:col-span-2 border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-[#f0f4f8] text-[#003366]">
                  <th className="p-3 font-bold uppercase tracking-wider text-xs border-b border-slate-200">ID</th>
                  <th className="p-3 font-bold uppercase tracking-wider text-xs border-b border-slate-200">Item Description</th>
                  <th className="p-3 font-bold uppercase tracking-wider text-xs border-b border-slate-200 text-center">Avail / Total</th>
                  <th className="p-3 font-bold uppercase tracking-wider text-xs border-b border-slate-200">Location</th>
                  <th className="p-3 font-bold uppercase tracking-wider text-xs border-b border-slate-200"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inventory.length === 0 ? (
                  <tr><td colSpan="5" className="p-8 text-center text-slate-400">No items in inventory.</td></tr>
                ) : inventory.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-mono text-slate-500 text-xs">{item.id}</td>
                    <td className="p-3">
                       <span className="font-bold text-[#003366]">{item.name}</span>
                       <span className="block font-medium text-slate-400 text-xs">{item.category}</span>
                    </td>
                    <td className="p-3 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold tracking-wide shadow-sm ${item.availableQuantity === 0 ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {item.availableQuantity} / {item.totalQuantity}
                      </span>
                    </td>
                    <td className="p-3 text-slate-600 font-medium text-sm">{item.location || '-'}</td>
                    <td className="p-3 text-right">
                       <button onClick={() => handleDelete(item.id)} className="text-red-400 hover:text-red-600 font-medium text-xs px-2 py-1 border border-red-200 hover:bg-red-50 rounded">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

// ----------------------------------------------------------------------
// 3. SETTINGS MANAGERS (Stations & Categories)
// ----------------------------------------------------------------------
function ListManager({ title, list, onSave, placeholder }) {
  const [newItem, setNewItem] = useState("");

  const handleAdd = (e) => {
    e.preventDefault();
    if (newItem && !list.includes(newItem)) {
      onSave([...list, newItem]);
      setNewItem("");
    }
  };

  const handleRemove = (itemToRemove) => {
    onSave(list.filter(i => i !== itemToRemove));
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="flex items-center mb-6">
        <div className="bg-[#003366] w-2 h-8 mr-3 rounded-full"></div>
        <h2 className="text-2xl font-black text-slate-800">Manage {title}</h2>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <form onSubmit={handleAdd} className="p-4 bg-slate-50 border-b border-slate-200 flex gap-4">
          <input
            type="text"
            value={newItem}
            onChange={e => setNewItem(e.target.value)}
            placeholder={placeholder}
            className="flex-1 border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-[#003366] outline-none"
          />
          <button type="submit" className="bg-[#003366] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#004799] transition-colors">
            Add
          </button>
        </form>
        <ul className="divide-y divide-slate-100">
          {list.map((item, idx) => (
            <li key={idx} className="p-4 flex justify-between items-center hover:bg-slate-50">
              <span className="font-medium text-slate-700">{item}</span>
              <button onClick={() => handleRemove(item)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg text-sm font-bold transition-colors">
                Remove
              </button>
            </li>
          ))}
          {list.length === 0 && <li className="p-6 text-center text-slate-400">List is empty.</li>}
        </ul>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------
// 4. REPORTS DASHBOARD
// ----------------------------------------------------------------------
function ReportsDashboard({ loans }) {
  return (
    <div className="p-6">
      <div className="flex items-center mb-6">
        <div className="bg-[#003366] w-2 h-8 mr-3 rounded-full"></div>
        <h2 className="text-2xl font-black text-slate-800">Transaction History</h2>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-[#003366] text-white">
                  <th className="p-4 font-bold uppercase tracking-wider text-xs">Trans ID</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-xs">Status</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-xs">Borrower Info</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-xs">Out Date</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-xs">Due Date</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-xs w-1/3">Items Overview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loans.map(loan => {
                  const isOverdue = loan.status === 'Active' && loan.returnDueDate < new Date().toISOString().split('T')[0];
                  return (
                  <tr key={loan.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-mono font-bold text-slate-500 text-xs">{loan.id}</td>
                    <td className="p-4">
                       <span className={`px-3 py-1 rounded-full text-xs font-bold shadow-sm border ${
                          loan.status === 'Active'
                            ? isOverdue ? 'bg-red-100 text-red-800 border-red-200' : 'bg-sky-100 text-sky-800 border-sky-200'
                            : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                       }`}>
                          {isOverdue ? 'OVERDUE' : loan.status}
                       </span>
                    </td>
                    <td className="p-4">
                       <span className="font-bold text-[#003366] block">{loan.contactName}</span>
                       <span className="text-xs text-slate-500 font-medium">Stn {loan.stationBorrowing} • {loan.departmentUnit}</span>
                    </td>
                    <td className="p-4 text-slate-600">{loan.checkoutDate}</td>
                    <td className={`p-4 font-bold ${isOverdue ? 'text-red-600' : 'text-slate-600'}`}>{loan.returnDueDate}</td>
                    <td className="p-4 text-xs text-slate-500 font-medium">
                       {loan.items?.map(i => `${i.quantityOut}x ${i.itemDesc}`).join(', ')}
                    </td>
                  </tr>
                )})}
                {loans.length === 0 && <tr><td colSpan="6" className="p-8 text-center text-slate-400">No transactions recorded yet.</td></tr>}
              </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------
// 5. INSTRUCTIONS
// ----------------------------------------------------------------------
function Instructions() {
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center mb-6">
        <div className="bg-[#003366] w-2 h-8 mr-3 rounded-full"></div>
        <h2 className="text-2xl font-black text-slate-800">Platform Guide</h2>
      </div>
      <div className="space-y-4 text-slate-600 leading-relaxed">
         <p>Welcome to the digital <strong>Connect & Recover Program Inventory Log</strong>. This system allows you to strictly track physical assets leaving the station.</p>

         <div className="bg-sky-50 border border-sky-200 rounded-lg p-5">
           <h3 className="font-bold text-[#003366] text-lg mb-2 flex items-center"><FileText className="w-5 h-5 mr-2" /> How to Check Items Out</h3>
           <ol className="list-decimal pl-5 space-y-2">
             <li>Ensure the top active record dropdown is set to <strong>"CREATE NEW CHECK-OUT"</strong>.</li>
             <li>Fill in the Borrower details and Dates.</li>
             <li>Use the "ADD ITEM FROM INVENTORY" dropdown to add gear to the table.</li>
             <li>Have the borrower read the yellow warnings, then type their name in the blue Check-Out Signatures box.</li>
             <li>Click <strong>Save & Process Check-Out</strong>.</li>
           </ol>
         </div>

         <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-5">
           <h3 className="font-bold text-[#1b5e20] text-lg mb-2 flex items-center"><CheckCircle2 className="w-5 h-5 mr-2" /> How to Check Items In</h3>
           <ol className="list-decimal pl-5 space-y-2">
             <li>Use the top dropdown to select an <strong>Active Loan</strong>.</li>
             <li>The form will lock previous data and open the green <strong>Qty In</strong> and <strong>Condition</strong> columns.</li>
             <li>Physically verify the gear returned matches the numbers. Fill out the green signature boxes.</li>
             <li>Fill out the purple Internal Use boxes to state where the gear was restocked.</li>
             <li>Click <strong>Save Check-In Data</strong>.</li>
           </ol>
         </div>
      </div>
    </div>
  );
}
