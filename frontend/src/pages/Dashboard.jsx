import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { 
  PlusCircle, MapPin, Compass, Sparkles, LogOut, ArrowRight, 
  AlertCircle, CheckCircle2, History, X, Edit3, Grid, Search, 
  ShieldCheck, UserCheck, LayoutDashboard, FileText
} from 'lucide-react';

function Dashboard() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  
  // Custom Sidebar Tabs
  const [activeTab, setActiveTab] = useState('overview'); // overview, report, lost-items, found-items, incoming-claims, my-claims, history
  
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // Modern 3D Notification State
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // Form Hooks
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('lost');
  const [location, setLocation] = useState('');

  // Profile Form States
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profileContact, setProfileContact] = useState('');
  const [profileCnic, setProfileCnic] = useState('');

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (!userStr || !token) {
      navigate('/login');
      return;
    }
    const formattedUser = JSON.parse(userStr);
    setCurrentUser(formattedUser);
    setProfileName(formattedUser.name || '');
    setProfileEmail(formattedUser.email || '');
    setProfileContact(formattedUser.contact || '');
    setProfileCnic(formattedUser.cnic || '');
    fetchItems();
  }, [navigate]);

  const showNotification = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 4000);
  };

  const fetchItems = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/items');
      if (response.data.success) {
        setItems(response.data.data);
      }
    } catch (err) {
      showNotification('Failed to load items from server.', 'error');
    }
  };

  const handleCreateItem = async (e) => {
    e.preventDefault();
    const currentUserId = currentUser?.id || currentUser?._id;

    try {
      const response = await axios.post('http://localhost:5000/api/items', { 
        title, 
        description, 
        category, 
        status, 
        location, 
        reportedBy: currentUserId 
      });
      if (response.data.success) {
        showNotification('Your item report has been uploaded successfully!', 'success');
        setTitle('');
        setDescription('');
        setCategory('');
        setLocation('');
        fetchItems();
        setActiveTab('overview'); // Redirect back to overview after post
      }
    } catch (err) {
      showNotification('Something went wrong. Please check your inputs.', 'error');
    }
  };

  const handleClaimItem = async (itemId) => {
    const currentUserId = currentUser?.id || currentUser?._id;
    try {
      const response = await axios.post('http://localhost:5000/api/items/claim', {
        itemId,
        userId: currentUserId
      });
      if (response.data.success) {
        showNotification(response.data.message, 'success');
        fetchItems();
      }
    } catch (err) {
      showNotification(err.response?.data?.message || 'Claim process failed.', 'error');
    }
  };

  const handleApproveClaim = async (itemId) => {
    try {
      const response = await axios.post('http://localhost:5000/api/items/claim/approve', { itemId });
      if (response.data.success) {
        showNotification('Claim request approved! Item successfully handed over.', 'success');
        fetchItems();
      }
    } catch (err) {
      showNotification('Approval failed.', 'error');
    }
  };

  const handleRejectClaim = async (itemId) => {
    try {
      const response = await axios.post('http://localhost:5000/api/items/claim/reject', { itemId });
      if (response.data.success) {
        showNotification('Claim request rejected. Item is available again.', 'success');
        fetchItems();
      }
    } catch (err) {
      showNotification('Rejection failed.', 'error');
    }
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const updated = { ...currentUser, name: profileName, email: profileEmail, contact: profileContact, cnic: profileCnic };
    setCurrentUser(updated);
    localStorage.setItem('user', JSON.stringify(updated));
    setIsEditingProfile(false);
    showNotification('Profile updated successfully!', 'success');
  };

  const currentUserId = currentUser?.id || currentUser?._id;
  const lostItemsArray = items.filter(i => i.status === 'lost');
  const foundItemsArray = items.filter(i => i.status === 'found');
  const uniqueCategories = ['all', ...new Set(items.map(i => i.category?.toLowerCase()).filter(Boolean))];

  const getFilteredCollection = (baseArray) => {
    let filtered = baseArray;
    if (selectedCategoryFilter !== 'all') {
      filtered = filtered.filter(i => i.category?.toLowerCase() === selectedCategoryFilter);
    }
    if (searchQuery.trim() !== '') {
      filtered = filtered.filter(i => 
        i.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        i.description?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        i.location?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return filtered;
  };

  const claimsOnMyItems = items.filter(i => (i.reportedBy?._id || i.reportedBy) === currentUserId && i.claimStatus === 'pending');
  const myClaimedRequests = items.filter(i => (i.claimedBy?._id || i.claimedBy) === currentUserId);

  // Common Reusable Component for displaying Item Cards across different tabs
  const renderItemCard = (item) => {
    const itemReporterId = item.reportedBy?._id || item.reportedBy;
    const isOwnReport = itemReporterId === currentUserId;

    return (
      <div key={item._id} className={`p-5 bg-slate-950/60 border border-slate-900 rounded-2xl relative overflow-hidden transition-all duration-300 hover:scale-[1.01] shadow-lg backdrop-blur-md ${item.status === 'lost' ? 'hover:border-rose-500/40' : 'hover:border-emerald-500/40'}`}>
        <div className={`absolute top-0 left-0 w-1 h-full ${item.status === 'lost' ? 'bg-rose-500' : 'bg-emerald-500'}`}></div>
        <div className="flex justify-between items-start mb-2">
          <h4 className="font-black text-base text-white uppercase tracking-wide">{item.title}</h4>
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${item.status === 'lost' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>{item.status}</span>
            
            {!isOwnReport && item.claimStatus === 'available' && (
              <button onClick={() => handleClaimItem(item._id)} className="bg-gradient-to-r from-cyan-500 to-emerald-500 hover:opacity-90 text-white font-black px-3 py-1 rounded-lg text-[10px] uppercase tracking-widest cursor-pointer shadow-[0_4px_12px_rgba(6,182,212,0.3)] transition">Claim</button>
            )}
            {item.claimStatus === 'pending' && (
              <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded text-[8px] font-black tracking-widest uppercase">Waiting for Owner</span>
            )}
            {item.claimStatus === 'approved' && (
              <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2 py-0.5 rounded text-[8px] font-black tracking-widest uppercase">🤝 Done / Handed Over</span>
            )}
          </div>
        </div>
        <p className="text-xs text-slate-400 font-semibold leading-relaxed mb-3">{item.description}</p>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500 font-black uppercase tracking-wider border-t border-slate-900/60 pt-3">
          <span className="flex items-center gap-1 text-slate-300"><MapPin size={11} className="text-rose-400"/> {item.location}</span>
          <span className="text-slate-400">Posted By: <strong className="text-cyan-400">{item.reportedBy?.name || 'Verified User'}</strong></span>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full min-h-screen flex bg-[#02040a] text-slate-200 overflow-x-hidden relative font-sans">
      
      {/* 3D BEAUTIFUL CUSTOM ANIMATED NOTIFICATION */}
      {toast.show && (
        <div className={`fixed top-6 right-6 z-[200] max-w-sm w-full p-4 rounded-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] border flex items-center gap-3 transition-all duration-500 transform translate-y-0 opacity-100 scale-100 animate-bounce-short backdrop-blur-xl ${toast.type === 'success' ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200 shadow-emerald-900/20' : 'bg-rose-950/80 border-rose-500/50 text-rose-200 shadow-rose-900/20'}`}>
          <div className={`p-2 rounded-xl ${toast.type === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
            {toast.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          </div>
          <div className="flex-1">
            <p className="text-xs font-black tracking-wide uppercase">{toast.type === 'success' ? 'Success Notification' : 'System Error'}</p>
            <p className="text-[11px] font-bold text-slate-300 mt-0.5">{toast.message}</p>
          </div>
          <button onClick={() => setToast({ ...toast, show: false })} className="text-slate-400 hover:text-white cursor-pointer"><X size={14} /></button>
        </div>
      )}

      {/* LEFT SIDEBAR NAVIGATION */}
      <aside className="w-64 fixed top-0 left-0 h-screen bg-[#0a0f1d] border-r border-slate-900 p-6 flex flex-col justify-between z-40">
        <div>
          {/* Logo */}
          <div onClick={() => setActiveTab('overview')} className="flex items-center gap-3 mb-10 cursor-pointer group">
            <div className="w-9 h-9 bg-gradient-to-tr from-emerald-600 via-cyan-500 to-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg transition duration-300 group-hover:rotate-12">
              <Compass size={18} />
            </div>
            <span className="text-lg font-black tracking-widest text-white"> ZERO<span className="text-emerald-400">LOST</span> </span>
          </div>

          {/* Nav Tabs */}
          <nav className="space-y-1.5">
            <p className="text-[9px] font-black tracking-widest text-slate-500 uppercase px-3 mb-2">Main Menu</p>
            
            <button onClick={() => setActiveTab('overview')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${activeTab === 'overview' ? 'bg-gradient-to-r from-emerald-600/20 to-cyan-600/10 text-emerald-400 border-l-4 border-emerald-500 pl-2' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}>
              <LayoutDashboard size={14} /> <span>All Reported Items</span>
            </button>

            <button onClick={() => setActiveTab('report')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${activeTab === 'report' ? 'bg-gradient-to-r from-emerald-600/20 to-cyan-600/10 text-emerald-400 border-l-4 border-emerald-500 pl-2' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}>
              <PlusCircle size={14} /> <span>Report a New Item</span>
            </button>

            <p className="text-[9px] font-black tracking-widest text-slate-500 uppercase px-3 pt-4 mb-2">Categories Views</p>

            <button onClick={() => setActiveTab('lost-items')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${activeTab === 'lost-items' ? 'bg-gradient-to-r from-rose-600/20 to-pink-600/10 text-rose-400 border-l-4 border-rose-500 pl-2' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}>
              <AlertCircle size={14} /> <span>Lost Items List</span>
            </button>

            <button onClick={() => setActiveTab('found-items')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${activeTab === 'found-items' ? 'bg-gradient-to-r from-emerald-600/20 to-cyan-600/10 text-emerald-400 border-l-4 border-emerald-500 pl-2' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}>
              <CheckCircle2 size={14} /> <span>Found Items List</span>
            </button>

            <p className="text-[9px] font-black tracking-widest text-slate-500 uppercase px-3 pt-4 mb-2">Your Activity Tracker</p>

            <button onClick={() => setActiveTab('incoming-claims')} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${activeTab === 'incoming-claims' ? 'bg-gradient-to-r from-amber-600/20 to-yellow-600/10 text-amber-400 border-l-4 border-amber-500 pl-2' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}>
              <div className="flex items-center gap-3"><ShieldCheck size={14} /> <span>Claims on My Items</span></div>
              {claimsOnMyItems.length > 0 && <span className="bg-amber-500 text-slate-950 font-black px-1.5 py-0.5 text-[9px] rounded-md">{claimsOnMyItems.length}</span>}
            </button>

            <button onClick={() => setActiveTab('my-claims')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${activeTab === 'my-claims' ? 'bg-gradient-to-r from-cyan-600/20 to-blue-600/10 text-cyan-400 border-l-4 border-cyan-500 pl-2' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}>
              <UserCheck size={14} /> <span>My Sent Claim Requests</span>
            </button>

            <button onClick={() => setActiveTab('history')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${activeTab === 'history' ? 'bg-gradient-to-r from-slate-600/20 to-slate-700/10 text-slate-300 border-l-4 border-slate-400 pl-2' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}`}>
              <History size={14} /> <span>All System Logs</span>
            </button>
          </nav>
        </div>

        {/* User Account Button at Sidebar Bottom */}
        <div className="space-y-3 pt-4 border-t border-slate-900">
          <button onClick={() => setShowProfileModal(true)} className="w-full flex items-center gap-2.5 px-3 py-2 bg-slate-950 border border-slate-900 rounded-xl text-xs font-black text-slate-300 hover:border-emerald-500 transition duration-300 cursor-pointer shadow-md">
            <div className="w-5 h-5 rounded bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-[10px] font-black text-white uppercase">{currentUser?.name?.charAt(0) || 'U'}</div>
            <span className="truncate max-w-[120px] uppercase text-[10px] tracking-wider">{currentUser?.name || 'My Profile'}</span>
          </button>
          <button onClick={() => { localStorage.clear(); navigate('/login'); }} className="w-full bg-gradient-to-r from-rose-600 to-pink-600 hover:opacity-90 text-white font-black py-2.5 rounded-xl text-[10px] uppercase tracking-widest transition duration-300 flex items-center justify-center gap-1.5 cursor-pointer">
            <LogOut size={12} /> <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT CONTAINER AREA */}
      <main className="flex-1 pl-64 min-h-screen flex flex-col">
        
        {/* HEADER BAR WITH SEARCH FILTERS */}
        <header className="w-full px-8 py-5 border-b border-slate-900 bg-[#02040a]/80 backdrop-blur-md sticky top-0 z-30 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="w-full md:w-1/2 relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"><Search size={15} /></span>
            <input type="text" placeholder="Search missing gadgets, books, wallets, keys, phone models or locations..." className="w-full pl-11 pr-4 py-2.5 bg-[#0a0f1d] border border-slate-850 rounded-xl text-xs font-bold outline-none text-white focus:border-cyan-500 transition shadow-inner" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 bg-[#0a0f1d] border border-slate-850 px-3 py-2.5 rounded-xl min-w-[180px]">
              <Grid size={13} className="text-emerald-400" />
              <select className="bg-transparent text-[11px] font-black text-slate-300 outline-none cursor-pointer uppercase tracking-wider w-full" value={selectedCategoryFilter} onChange={(e) => setSelectedCategoryFilter(e.target.value)}>
                {uniqueCategories.map(cat => (
                  <option key={cat} value={cat} className="bg-slate-950 text-white font-bold">Category: {cat.toUpperCase()}</option>
                ))}
              </select>
            </div>
          </div>
        </header>

        {/* DYNAMIC SCREEN DISPLAY WORKSPACE */}
        <section className="p-8 flex-1 max-w-[1200px] w-full mx-auto">
          
          {/* TAB 1: ALL REPORTED ITEMS (OVERVIEW) */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <LayoutDashboard size={20} className="text-emerald-400" /> All Reported Items Feed
                  </h2>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">Here is a list of everything recently lost or found inside the campus.</p>
                </div>
              </div>

              {/* STATS BENTO TILES INSIDE OVERVIEW PANEL */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div onClick={() => setActiveTab('lost-items')} className="p-4 bg-rose-950/20 border border-rose-900/30 rounded-xl flex justify-between items-center hover:scale-[1.02] transition cursor-pointer">
                  <div>
                    <div className="text-[10px] font-black text-rose-400 uppercase tracking-widest">Lost Items</div>
                    <div className="text-2xl font-black text-white mt-1">{lostItemsArray.length}</div>
                  </div>
                  <div className="p-2.5 bg-rose-500/10 text-rose-400 rounded-xl"><AlertCircle size={18} /></div>
                </div>
                <div onClick={() => setActiveTab('found-items')} className="p-4 bg-emerald-950/20 border border-emerald-900/30 rounded-xl flex justify-between items-center hover:scale-[1.02] transition cursor-pointer">
                  <div>
                    <div className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Found Items</div>
                    <div className="text-2xl font-black text-white mt-1">{foundItemsArray.length}</div>
                  </div>
                  <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl"><CheckCircle2 size={18} /></div>
                </div>
                <div onClick={() => setActiveTab('history')} className="p-4 bg-slate-900/40 border border-slate-800 rounded-xl flex justify-between items-center hover:scale-[1.02] transition cursor-pointer">
                  <div>
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Logs</div>
                    <div className="text-2xl font-black text-white mt-1">{items.length}</div>
                  </div>
                  <div className="p-2.5 bg-slate-800 text-slate-400 rounded-xl"><History size={18} /></div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {getFilteredCollection(items).length === 0 ? (
                  <div className="text-center py-16 text-slate-600 font-bold text-xs uppercase border border-dashed border-slate-900 rounded-2xl col-span-2">No matching item reports found.</div>
                ) : (
                  getFilteredCollection(items).map(item => renderItemCard(item))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: REPORT A NEW ITEM FORM */}
          {activeTab === 'report' && (
            <div className="max-w-xl mx-auto bg-[#0a0f1d] border border-slate-850 p-6 md:p-8 rounded-3xl shadow-2xl animate-fadeIn">
              <h3 className="text-sm font-black text-white uppercase tracking-widest border-b border-slate-900 pb-4 mb-6 flex items-center gap-2">
                <PlusCircle className="text-emerald-400" size={18} /> Fill Item Details Below
              </h3>
              <form onSubmit={handleCreateItem} className="space-y-4">
                <div>
                  <label className="text-[10px] font-black text-emerald-400 uppercase block mb-1 pl-1">What item is this?</label>
                  <input type="text" required placeholder="e.g. Black iPhone, Keys with Red Keychain, Wallet" className="w-full px-4 py-3 rounded-xl font-bold text-xs outline-none text-white bg-slate-950 border border-slate-850 focus:border-cyan-500 transition" value={title} onChange={(e) => setTitle(e.target.value)}/>
                </div>
                <div>
                  <label className="text-[10px] font-black text-emerald-400 uppercase block mb-1 pl-1">Item Category Type</label>
                  <input type="text" required placeholder="e.g. Electronics, Documents, Keys, Clothes" className="w-full px-4 py-3 rounded-xl font-bold text-xs outline-none text-white bg-slate-950 border border-slate-850 focus:border-cyan-500 transition" value={category} onChange={(e) => setCategory(e.target.value)}/>
                </div>
                <div>
                  <label className="text-[10px] font-black text-emerald-400 uppercase block mb-1 pl-1">Report Type Status</label>
                  <select className="w-full px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl text-slate-300 text-xs font-bold outline-none cursor-pointer focus:border-cyan-500 transition" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="lost" className="bg-slate-950 text-slate-300 font-bold">🔴 Lost (I missed/lost this item)</option>
                    <option value="found" className="bg-slate-950 text-slate-300 font-bold">🟢 Found (I found someone's item)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-emerald-400 uppercase block mb-1 pl-1">Where did this happen inside campus?</label>
                  <input type="text" required placeholder="e.g. Cafeteria, Room 204, Library Ground Floor" className="w-full px-4 py-3 rounded-xl font-bold text-xs outline-none text-white bg-slate-950 border border-slate-850 focus:border-cyan-500 transition" value={location} onChange={(e) => setLocation(e.target.value)}/>
                </div>
                <div>
                  <label className="text-[10px] font-black text-emerald-400 uppercase block mb-1 pl-1">Add Extra Details/Identification Marks</label>
                  <textarea required rows="4" placeholder="Write color, unique stickers, condition or time found to identify it properly..." className="w-full px-4 py-3 rounded-xl resize-none font-bold text-xs outline-none text-white bg-slate-950 border border-slate-850 focus:border-cyan-500 transition" value={description} onChange={(e) => setDescription(e.target.value)}/>
                </div>
                <button type="submit" className="w-full py-3.5 bg-gradient-to-r from-emerald-600 via-emerald-500 to-cyan-500 text-white rounded-xl text-xs uppercase tracking-widest font-black flex items-center justify-center gap-2 cursor-pointer transition shadow-lg shadow-emerald-950"> Upload Item Report Now <ArrowRight size={13} /> </button>
              </form>
            </div>
          )}

          {/* TAB 3: LOST ITEMS LIST SCREEN */}
          {activeTab === 'lost-items' && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h2 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <AlertCircle className="text-rose-500" /> Filtered Lost Items Directory
                </h2>
                <p className="text-xs text-slate-400 font-medium mt-0.5">These items are currently missing. If you found them, click Claim to inform the owner.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {getFilteredCollection(lostItemsArray).length === 0 ? (
                  <div className="text-center py-16 text-slate-600 font-bold text-xs uppercase border border-dashed border-slate-900 rounded-2xl col-span-2">No missing lost items found.</div>
                ) : (
                  getFilteredCollection(lostItemsArray).map(item => renderItemCard(item))
                )}
              </div>
            </div>
          )}

          {/* TAB 4: FOUND ITEMS LIST SCREEN */}
          {activeTab === 'found-items' && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h2 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle2 className="text-emerald-500" /> Filtered Found Items Directory
                </h2>
                <p className="text-xs text-slate-400 font-medium mt-0.5">These items were recovered by someone. If one belongs to you, press Claim to view the contact info.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {getFilteredCollection(foundItemsArray).length === 0 ? (
                  <div className="text-center py-16 text-slate-600 font-bold text-xs uppercase border border-dashed border-slate-900 rounded-2xl col-span-2">No found recovered items inside logs.</div>
                ) : (
                  getFilteredCollection(foundItemsArray).map(item => renderItemCard(item))
                )}
              </div>
            </div>
          )}

          {/* TAB 5: INCOMING CLAIMS CENTER (Owner Notification Screen) */}
          {activeTab === 'incoming-claims' && (
            <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn">
              <div>
                <h2 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="text-amber-400" /> People Who Found/Claimed Your Items
                </h2>
                <p className="text-xs text-slate-400 font-medium mt-0.5">When someone claims or recovers your reported items, their profile requests pop up here.</p>
              </div>

              <div className="space-y-4">
                {claimsOnMyItems.length === 0 ? (
                  <div className="text-center py-16 text-slate-600 font-bold text-xs uppercase border border-dashed border-slate-850 rounded-2xl">No one has submitted a claim on your items yet.</div>
                ) : (
                  claimsOnMyItems.map(item => (
                    <div key={item._id} className="p-5 bg-slate-950 border border-slate-900 rounded-2xl shadow-xl transition duration-200 hover:border-amber-500/20">
                      <div className="text-sm font-black text-white uppercase mb-2">Item Name: <span className="text-cyan-400">{item.title}</span></div>
                      
                      <div className="text-xs text-slate-300 font-medium bg-[#0f162a] border border-slate-850 p-4 rounded-xl mb-4 space-y-1">
                        <span className="text-emerald-400 font-black uppercase tracking-wider block mb-1">Claimer Identity Details:</span>
                        <div>Student Name: <strong className="text-white">{item.claimerContact?.name}</strong></div>
                        <div>Mobile Contact: <strong className="text-white font-mono">{item.claimerContact?.contact}</strong></div>
                        <div>Email Account: <strong className="text-white font-mono">{item.claimerContact?.email}</strong></div>
                      </div>
                      
                      <div className="flex gap-3">
                        <button onClick={() => handleApproveClaim(item._id)} className="flex-1 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-90 text-white font-black rounded-xl text-xs uppercase tracking-wider cursor-pointer shadow-md transition">Confirm & Handover Item</button>
                        <button onClick={() => handleRejectClaim(item._id)} className="py-2.5 px-4 bg-rose-950 text-rose-400 border border-rose-900 hover:bg-rose-900 font-black rounded-xl text-xs uppercase tracking-wider cursor-pointer transition">Reject Request</button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 6: MY TRACKED CLAIMS PANEL */}
          {activeTab === 'my-claims' && (
            <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn">
              <div>
                <h2 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <UserCheck className="text-cyan-400" /> Tracking Your Sent Claims Status
                </h2>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Check whether item owners have approved or pending your submitted claim requests.</p>
              </div>

              <div className="space-y-4">
                {myClaimedRequests.length === 0 ? (
                  <div className="text-center py-16 text-slate-600 font-bold text-xs uppercase border border-dashed border-slate-850 rounded-2xl">You haven't applied for any claims yet.</div>
                ) : (
                  myClaimedRequests.map(item => (
                    <div key={item._id} className="p-4 bg-slate-950/80 border border-slate-900 rounded-xl flex justify-between items-center shadow-md">
                      <div>
                        <div className="text-sm font-black text-white uppercase">{item.title}</div>
                        <div className="text-[10px] text-slate-500 font-black uppercase mt-1">Item Posted By: <span className="text-slate-300">{item.reportedBy?.name || 'Verified Student'}</span></div>
                      </div>
                      <div>
                        {item.claimStatus === 'pending' && <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest animate-pulse">Pending Review</span>}
                        {item.claimStatus === 'approved' && <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">Approved & Handovered</span>}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 7: ALL SYSTEM LOGS HISTORIC DATA */}
          {activeTab === 'history' && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h2 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <History className="text-slate-400" /> Complete System Archives
                </h2>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Full historical database timeline records for all tracking items reported.</p>
              </div>
              <div className="space-y-3">
                {getFilteredCollection(items).map(item => (
                  <div key={item._id} className="p-4 bg-slate-950/50 border border-slate-900 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-inner">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-black text-sm text-white uppercase">{item.title}</span>
                        <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${item.status === 'lost' ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'}`}>{item.status}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 font-medium">{item.description}</p>
                    </div>
                    <div className="text-[10px] text-slate-500 font-black uppercase tracking-wider text-left sm:text-right">
                      <div>Location: <span className="text-slate-300">{item.location}</span></div>
                      <div>Category: <span className="text-slate-300">{item.category}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </section>
      </main>

      {/* MODAL WINDOW POPUP FOR EDITING PROFILE */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] animate-fadeIn">
          <div className="bg-[#0a0f1d] border border-slate-850 max-w-[460px] w-full rounded-3xl p-6 shadow-2xl relative transition-transform transform scale-100">
            <button onClick={() => { setShowProfileModal(false); setIsEditingProfile(false); }} className="absolute top-4 right-4 text-slate-500 hover:text-white p-1 rounded-lg hover:bg-slate-900 cursor-pointer transition">
              <X size={18} />
            </button>
            <div className="flex items-center gap-3 mb-6 border-b border-slate-900 pb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-cyan-500 to-blue-600 flex items-center justify-center text-white font-black text-sm shadow-md uppercase">
                {profileName.charAt(0) || 'U'}
              </div>
              <div>
                <h3 className="font-black text-white text-base">Student Profile Card</h3>
                <p className="text-[10px] text-emerald-400 font-black uppercase tracking-wider">Verified User Logs Account</p>
              </div>
            </div>
            {!isEditingProfile ? (
              <div className="space-y-3.5">
                <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl">
                  <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Full Name</div>
                  <div className="text-xs font-black text-white mt-0.5">{profileName || 'Not Available'}</div>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl">
                  <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Email Address</div>
                  <div className="text-xs font-black text-white mt-0.5">{profileEmail || 'Not Available'}</div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl">
                    <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Phone Contact</div>
                    <div className="text-xs font-black text-white mt-0.5">{profileContact || 'Not Set'}</div>
                  </div>
                  <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl">
                    <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">CNIC Card No</div>
                    <div className="text-xs font-black text-white mt-0.5">{profileCnic || 'Not Set'}</div>
                  </div>
                </div>
                <button onClick={() => setIsEditingProfile(true)} className="w-full py-3 bg-slate-900 border border-slate-850 text-emerald-400 font-black text-xs rounded-xl uppercase tracking-widest flex items-center justify-center gap-2 mt-2 cursor-pointer hover:bg-slate-850 transition">
                  <Edit3 size={13} /> Modify Account Profile
                </button>
              </div>
            ) : (
              <form onSubmit={handleSaveProfile} className="space-y-3.5">
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Full Name</label>
                  <input type="text" className="w-full px-4 py-2.5 rounded-xl text-xs font-bold outline-none text-white bg-slate-950 border border-slate-850 focus:border-emerald-500/50 transition" value={profileName} onChange={(e) => setProfileName(e.target.value)} required />
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Email Address</label>
                  <input type="email" className="w-full px-4 py-2.5 rounded-xl text-xs font-bold outline-none text-white bg-slate-950 border border-slate-850 focus:border-emerald-500/50 transition" value={profileEmail} onChange={(e) => setProfileEmail(e.target.value)} required />
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Phone Number</label>
                  <input type="text" className="w-full px-4 py-2.5 rounded-xl text-xs font-bold outline-none text-white bg-slate-950 border border-slate-850 focus:border-emerald-500/50 transition" value={profileContact} onChange={(e) => setProfileContact(e.target.value)} required />
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">CNIC Number</label>
                  <input type="text" className="w-full px-4 py-2.5 rounded-xl text-xs font-bold outline-none text-white bg-slate-950 border border-slate-850 focus:border-emerald-500/50 transition" value={profileCnic} onChange={(e) => setProfileCnic(e.target.value)} required />
                </div>
                <div className="grid grid-cols-2 gap-3 mt-4">
                  <button type="button" onClick={() => setIsEditingProfile(false)} className="py-2.5 bg-slate-900 text-slate-400 border border-slate-850 rounded-xl text-xs font-black uppercase cursor-pointer">Cancel</button>
                  <button type="submit" className="py-2.5 bg-gradient-to-r from-emerald-600 to-cyan-600 text-white rounded-xl text-xs font-black uppercase cursor-pointer">Update Save</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* PREMIUM CSS STYLES FOR CUBIC ANIMATIONS */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        
        @keyframes bounceShort {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-4px) scale(1.02); }
        }
        .animate-bounce-short { animation: bounceShort 2s infinite ease-in-out; }
      `}</style>
    </div>
  );
}

export default Dashboard;