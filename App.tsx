import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ProjectModule from './components/ProjectModule';
import AccountingModule from './components/AccountingModule';
import ResourceModule from './components/ResourceModule';
import LaborModule from './components/LaborModule';
import SiteInspectionModule from './components/SiteInspectionModule'; // Import
import { MOCK_PROJECTS, MOCK_MATERIALS, MOCK_MACHINES, MOCK_EMPLOYEES, MOCK_ISSUES, MOCK_FINANCE, MOCK_INSPECTIONS } from './constants';
import { Menu, Edit2, Trash2, Save, X } from 'lucide-react';
import { Project, Issue, SiteInspection } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS);
  const [issues, setIssues] = useState<Issue[]>(MOCK_ISSUES);
  const [inspections, setInspections] = useState<SiteInspection[]>(MOCK_INSPECTIONS);

  // Global Issue Editing State
  const [editingGlobalIssueId, setEditingGlobalIssueId] = useState<string | null>(null);
  const [tempIssueData, setTempIssueData] = useState<Partial<Issue>>({});

  // Mock Data Integration (In a real app, this would be Context or Redux)
  const materials = MOCK_MATERIALS;
  const machines = MOCK_MACHINES;
  const employees = MOCK_EMPLOYEES;
  const finance = MOCK_FINANCE;

  const handleAddProject = (newProject: Project) => {
    setProjects(prev => [...prev, newProject]);
  };

  const handleUpdateProject = (updatedProject: Project) => {
    setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
  };

  const handleDeleteProject = (projectId: string) => {
      // Remove project
      setProjects(prev => prev.filter(p => p.id !== projectId));
      // Remove associated issues
      setIssues(prev => prev.filter(i => i.projectId !== projectId));
      // Remove associated inspections
      setInspections(prev => prev.filter(i => i.projectId !== projectId));
  };

  // Issue Handlers
  const handleAddIssue = (newIssue: Issue) => {
    setIssues(prev => [...prev, newIssue]);
  };

  const handleUpdateIssue = (updatedIssue: Issue) => {
    setIssues(prev => prev.map(i => i.id === updatedIssue.id ? updatedIssue : i));
  };

  const handleDeleteIssue = (issueId: string) => {
    if (confirm("คุณแน่ใจหรือไม่ที่จะลบปัญหานี้?")) {
      setIssues(prev => prev.filter(i => i.id !== issueId));
    }
  };

  // Global Issue Edit Handlers
  const startEditGlobalIssue = (issue: Issue) => {
    setEditingGlobalIssueId(issue.id);
    setTempIssueData(issue);
  };

  const cancelEditGlobalIssue = () => {
    setEditingGlobalIssueId(null);
    setTempIssueData({});
  };

  const saveGlobalIssue = () => {
    if (editingGlobalIssueId && tempIssueData.id) {
      handleUpdateIssue(tempIssueData as Issue);
      setEditingGlobalIssueId(null);
      setTempIssueData({});
    }
  };

  // Inspection Handlers
  const handleAddInspection = (newInspection: SiteInspection) => {
      setInspections(prev => [newInspection, ...prev]);
      
      // Optionally update project inspection progress automatically
      const project = projects.find(p => p.id === newInspection.projectId);
      if (project) {
          const updatedProject = { ...project, inspectionProgress: newInspection.progressRating };
          handleUpdateProject(updatedProject);
      }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard projects={projects} issues={issues} finance={finance} />;
      case 'projects':
        return (
          <ProjectModule 
            projects={projects} 
            issues={issues} 
            onAddProject={handleAddProject} 
            onUpdateProject={handleUpdateProject}
            onDeleteProject={handleDeleteProject}
            onAddIssue={handleAddIssue}
            onUpdateIssue={handleUpdateIssue}
            onDeleteIssue={handleDeleteIssue}
          />
        );
      case 'inspection': // New Tab
        return (
          <SiteInspectionModule 
            projects={projects} 
            inspections={inspections} 
            onAddInspection={handleAddInspection} 
          />
        );
      case 'accounting':
        return <AccountingModule finance={finance} projects={projects} />;
      case 'resources':
        return <ResourceModule materials={materials} machines={machines} />;
      case 'labor':
        return <LaborModule employees={employees} />;
      case 'logistics':
        return (
          <div className="p-8 bg-white rounded-xl shadow-sm text-center">
            <h2 className="text-2xl font-bold mb-4">การจัดการขนส่งและยานพาหนะ</h2>
            <p className="text-slate-500">อยู่ระหว่างการพัฒนา (Demo: ระบบติดตาม GPS รถขนส่งปูน)</p>
          </div>
        );
      case 'issues':
        return (
          <div className="space-y-4">
             <h2 className="text-2xl font-bold mb-4">ปัญหาระหว่างการดำเนินงาน</h2>
             {issues.map(issue => (
               <div key={issue.id} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
                  {editingGlobalIssueId === issue.id ? (
                     <div className="space-y-3">
                        <div className="flex flex-col gap-2">
                          <label className="text-xs font-bold text-slate-500">รายละเอียด</label>
                          <input 
                            type="text" 
                            className="border rounded p-2 w-full text-sm"
                            value={tempIssueData.description || ''}
                            onChange={e => setTempIssueData({...tempIssueData, description: e.target.value})}
                          />
                        </div>
                        <div className="flex gap-4">
                           <div className="flex-1">
                              <label className="text-xs font-bold text-slate-500 block mb-1">ระดับความรุนแรง</label>
                              <select 
                                className="border rounded p-2 w-full text-sm"
                                value={tempIssueData.severity}
                                onChange={e => setTempIssueData({...tempIssueData, severity: e.target.value as any})}
                              >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                              </select>
                           </div>
                           <div className="flex-1">
                              <label className="text-xs font-bold text-slate-500 block mb-1">สถานะ</label>
                              <select 
                                className="border rounded p-2 w-full text-sm"
                                value={tempIssueData.status}
                                onChange={e => setTempIssueData({...tempIssueData, status: e.target.value as any})}
                              >
                                <option value="Open">Open</option>
                                <option value="Resolved">Resolved</option>
                              </select>
                           </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                           <button onClick={cancelEditGlobalIssue} className="px-3 py-1 text-sm bg-slate-100 text-slate-600 rounded flex items-center gap-1 hover:bg-slate-200">
                              <X className="w-4 h-4" /> ยกเลิก
                           </button>
                           <button onClick={saveGlobalIssue} className="px-3 py-1 text-sm bg-green-600 text-white rounded flex items-center gap-1 hover:bg-green-700">
                              <Save className="w-4 h-4" /> บันทึก
                           </button>
                        </div>
                     </div>
                  ) : (
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-red-600">{issue.description}</h3>
                        <p className="text-sm text-slate-500">Reported: {issue.reportedDate}</p>
                        <p className="text-xs text-slate-400">Project ID: {issue.projectId}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex gap-1 mb-1">
                           <span className="px-3 py-1 bg-slate-100 rounded text-sm h-fit">{issue.status}</span>
                           <span className={`text-xs px-2 py-1 rounded flex items-center ${
                             issue.severity === 'High' ? 'bg-red-100 text-red-700' : 
                             issue.severity === 'Medium' ? 'bg-orange-100 text-orange-700' : 
                             'bg-green-100 text-green-700'
                           }`}>
                             {issue.severity}
                           </span>
                        </div>
                        <div className="flex gap-2">
                           <button onClick={() => startEditGlobalIssue(issue)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors">
                              <Edit2 className="w-4 h-4" />
                           </button>
                           <button onClick={() => handleDeleteIssue(issue.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors">
                              <Trash2 className="w-4 h-4" />
                           </button>
                        </div>
                      </div>
                    </div>
                  )}
               </div>
             ))}
          </div>
        )
      default:
        return <Dashboard projects={projects} issues={issues} finance={finance} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={isSidebarOpen} 
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
      />

      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden bg-white shadow-sm p-4 flex items-center justify-between z-40">
           <h1 className="font-bold text-slate-800">FirstArthur CMS</h1>
           <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-600">
             <Menu className="w-6 h-6" />
           </button>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>
      
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
};

export default App;