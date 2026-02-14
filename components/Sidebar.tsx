import React from 'react';
import { 
  LayoutDashboard, 
  HardHat, 
  FileText, 
  DollarSign, 
  AlertTriangle, 
  Users, 
  Package, 
  Truck, 
  Briefcase,
  ClipboardCheck
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  toggleSidebar: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isOpen, toggleSidebar }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'จัดการโครงการ & สัญญา', icon: Briefcase },
    { id: 'inspection', label: 'การตรวจหน้างาน', icon: ClipboardCheck }, // New Menu Item
    { id: 'accounting', label: 'บัญชีและการเงิน', icon: DollarSign },
    { id: 'issues', label: 'ปัญหาและการดำเนินงาน', icon: AlertTriangle },
    { id: 'resources', label: 'วัสดุและเครื่องจักร', icon: Package },
    { id: 'labor', label: 'แรงงาน & ที่พัก', icon: Users },
    { id: 'logistics', label: 'ขนส่ง & ยานพาหนะ', icon: Truck },
  ];

  return (
    <div className={`${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transition-transform duration-300 ease-in-out flex flex-col shadow-xl`}>
      <div className="p-6 border-b border-slate-700 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-yellow-500">FirstArthur</h1>
          <p className="text-xs text-slate-400">Construction Management</p>
        </div>
        <button onClick={toggleSidebar} className="lg:hidden text-white">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => { setActiveTab(item.id); toggleSidebar(); }}
                className={`w-full flex items-center px-6 py-3 text-sm font-medium transition-colors duration-200 ${
                  activeTab === item.id 
                    ? 'bg-yellow-500 text-slate-900 shadow-md' 
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <item.icon className={`w-5 h-5 mr-3 ${activeTab === item.id ? 'text-slate-900' : 'text-slate-400'}`} />
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-slate-700 bg-slate-800">
        <div className="flex items-center">
          <div className="w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center text-slate-900 font-bold">
            FA
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-white">Admin User</p>
            <p className="text-xs text-slate-400">Head Engineer</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;