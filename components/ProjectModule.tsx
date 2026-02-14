import React, { useState } from 'react';
import { Project, ProjectStatus, Issue, ProjectTask } from '../types';
import { Plus, Calendar, FileText, AlertTriangle, MapPin, Locate, Trash2, Edit2, Save, X, ListTodo, AlertCircle, Bot, FileSignature, Upload, Printer, CheckCircle, Clock, Archive, LayoutList } from 'lucide-react';
import { generateContractDraft, analyzeContractFile } from '../services/geminiService';

interface ProjectModuleProps {
  projects: Project[];
  issues: Issue[];
  onAddProject: (project: Project) => void;
  onUpdateProject?: (project: Project) => void;
  onDeleteProject: (projectId: string) => void;
  onAddIssue?: (issue: Issue) => void;
  onUpdateIssue?: (issue: Issue) => void;
  onDeleteIssue?: (issueId: string) => void;
}

const ProjectModule: React.FC<ProjectModuleProps> = ({ 
  projects, 
  issues, 
  onAddProject, 
  onUpdateProject,
  onDeleteProject,
  onAddIssue,
  onUpdateIssue,
  onDeleteIssue
}) => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [projectFilter, setProjectFilter] = useState<'active' | 'history'>('active');
  
  // Task Management State
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [newTaskData, setNewTaskData] = useState<Partial<ProjectTask>>({ name: '', weight: 0, progress: 0 });

  // Issue Management State
  const [isAddingIssue, setIsAddingIssue] = useState(false);
  const [editingIssueId, setEditingIssueId] = useState<string | null>(null);
  const [newIssueData, setNewIssueData] = useState<Partial<Issue>>({ description: '', severity: 'Medium', status: 'Open' });

  // Inspection State
  const [isUpdatingInspection, setIsUpdatingInspection] = useState(false);
  const [tempInspectionProgress, setTempInspectionProgress] = useState(0);

  // Contract Management State
  const [activeTab, setActiveTab] = useState<'overview' | 'contract'>('overview');
  const [contractMode, setContractMode] = useState<'create' | 'analyze'>('create');
  const [contractTerms, setContractTerms] = useState('');
  const [generatedContract, setGeneratedContract] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [analysisText, setAnalysisText] = useState('');
  const [contractAnalysisResult, setContractAnalysisResult] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    customerName: '',
    startDate: '',
    endDate: '',
    contractValue: '',
    budget: '',
    location: ''
  });

  const getStatusColor = (status: ProjectStatus) => {
    switch(status) {
      case ProjectStatus.IN_PROGRESS: return 'bg-blue-100 text-blue-800';
      case ProjectStatus.COMPLETED: return 'bg-green-100 text-green-800';
      case ProjectStatus.DELAYED: return 'bg-red-100 text-red-800';
      case ProjectStatus.CANCELLED: return 'bg-slate-200 text-slate-600';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = `${position.coords.latitude.toFixed(6)}, ${position.coords.longitude.toFixed(6)}`;
          setFormData(prev => ({ ...prev, location: coords }));
        },
        (error) => {
          alert("ไม่สามารถดึงข้อมูลตำแหน่งได้: " + error.message);
        }
      );
    } else {
      alert("Browser นี้ไม่รองรับ Geolocation");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newProject: Project = {
      id: `P${Date.now().toString().slice(-4)}`, // Simple ID generation
      name: formData.name,
      customerName: formData.customerName,
      startDate: formData.startDate,
      endDate: formData.endDate,
      contractValue: Number(formData.contractValue),
      budget: Number(formData.budget),
      location: formData.location,
      status: ProjectStatus.PLANNING,
      progress: 0,
      inspectionProgress: 0,
      expenses: 0,
      tasks: []
    };
    onAddProject(newProject);
    setIsCreating(false);
    setFormData({
      name: '',
      customerName: '',
      startDate: '',
      endDate: '',
      contractValue: '',
      budget: '',
      location: ''
    });
  };

  // Task Handlers
  const calculateTotalWeight = (tasks: ProjectTask[]) => {
    return tasks.reduce((sum, task) => sum + task.weight, 0);
  };

  const calculateOverallProgress = (tasks: ProjectTask[]) => {
    const totalWeightedProgress = tasks.reduce((sum, task) => sum + (task.progress * task.weight / 100), 0);
    return Math.round(totalWeightedProgress * 10) / 10;
  };

  const updateProjectWithTasks = (tasks: ProjectTask[]) => {
    if (!selectedProject || !onUpdateProject) return;

    const newProgress = calculateOverallProgress(tasks);
    const updatedProject = {
      ...selectedProject,
      tasks: tasks,
      progress: newProgress
    };
    
    setSelectedProject(updatedProject);
    onUpdateProject(updatedProject);
  };

  const handleAddTask = () => {
    if (!selectedProject || !newTaskData.name || newTaskData.weight === undefined) return;
    
    const newTask: ProjectTask = {
      id: `T${Date.now()}`,
      name: newTaskData.name,
      weight: Number(newTaskData.weight),
      progress: Number(newTaskData.progress || 0)
    };

    const updatedTasks = [...(selectedProject.tasks || []), newTask];
    updateProjectWithTasks(updatedTasks);
    setNewTaskData({ name: '', weight: 0, progress: 0 });
    setIsAddingTask(false);
  };

  const handleDeleteTask = (taskId: string) => {
    if (!selectedProject) return;
    if (confirm("ต้องการลบงานนี้ใช่หรือไม่?")) {
        const updatedTasks = (selectedProject.tasks || []).filter(t => t.id !== taskId);
        updateProjectWithTasks(updatedTasks);
    }
  };

  const handleUpdateTask = (id: string, field: keyof ProjectTask, value: any) => {
    if (!selectedProject) return;
    const updatedTasks = (selectedProject.tasks || []).map(t => 
        t.id === id ? { ...t, [field]: value } : t
    );
    updateProjectWithTasks(updatedTasks);
  };

  // Timeline & Comparison Calculation
  const calculateTimeProgress = (startDate: string, endDate: string) => {
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    const now = new Date().getTime();
    
    if (now < start) return 0;
    if (now > end) return 100;
    
    const totalDuration = end - start;
    const elapsed = now - start;
    
    return Math.round((elapsed / totalDuration) * 100);
  };

  // Site Inspection Handler
  const handleUpdateInspection = () => {
    if (!selectedProject || !onUpdateProject) return;
    const updatedProject = {
      ...selectedProject,
      inspectionProgress: tempInspectionProgress
    };
    setSelectedProject(updatedProject);
    onUpdateProject(updatedProject);
    setIsUpdatingInspection(false);
  };

  // Issue Handlers (New)
  const handleSaveNewIssue = () => {
    if (!selectedProject || !onAddIssue || !newIssueData.description) return;
    const newIssue: Issue = {
        id: `I${Date.now()}`,
        projectId: selectedProject.id,
        description: newIssueData.description,
        severity: newIssueData.severity as 'Low'|'Medium'|'High',
        status: newIssueData.status as 'Open'|'Resolved',
        reportedDate: new Date().toISOString().split('T')[0]
    };
    onAddIssue(newIssue);
    setNewIssueData({ description: '', severity: 'Medium', status: 'Open' });
    setIsAddingIssue(false);
  };

  const handleUpdateExistingIssue = (issueId: string, updates: Partial<Issue>) => {
    if (!issues || !onUpdateIssue) return;
    const issueToUpdate = issues.find(i => i.id === issueId);
    if (issueToUpdate) {
        onUpdateIssue({ ...issueToUpdate, ...updates });
        setEditingIssueId(null);
    }
  };

  // Contract AI Handlers
  const handleGenerateContract = async () => {
    if (!selectedProject) return;
    setIsGenerating(true);
    const result = await generateContractDraft(
        selectedProject, 
        selectedProject.customerName, 
        "บริษัท FirstArthur จำกัด", 
        contractTerms
    );
    setGeneratedContract(result);
    setIsGenerating(false);
  };

  const handleAnalyzeContract = async () => {
    if (!analysisText) return;
    setIsAnalyzing(true);
    const result = await analyzeContractFile(analysisText);
    setContractAnalysisResult(result);
    setIsAnalyzing(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onload = (e) => {
              const text = e.target?.result as string;
              setAnalysisText(text);
          };
          reader.readAsText(file);
      }
  };

  const downloadTextAsFile = (text: string, filename: string) => {
      const blob = new Blob([text], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);
  };

  // Filter projects based on tab
  const filteredProjects = projects.filter(p => {
    const isActive = [ProjectStatus.PLANNING, ProjectStatus.IN_PROGRESS, ProjectStatus.DELAYED].includes(p.status);
    return projectFilter === 'active' ? isActive : !isActive;
  });

  if (isCreating) {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50">
          <h2 className="text-xl font-bold text-slate-800">สร้างโครงการใหม่</h2>
          <p className="text-sm text-slate-500">กรอกข้อมูลรายละเอียดโครงการและสัญญา</p>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">ชื่อโครงการ</label>
              <input
                required
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="ระบุชื่อโครงการ"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">ชื่อลูกค้า / บริษัทผู้ว่าจ้าง</label>
              <input
                required
                type="text"
                name="customerName"
                value={formData.customerName}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="ระบุชื่อลูกค้า"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">มูลค่าสัญญา (บาท)</label>
              <input
                required
                type="number"
                name="contractValue"
                value={formData.contractValue}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="0.00"
              />
            </div>
             <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">งบประมาณ (บาท)</label>
              <input
                required
                type="number"
                name="budget"
                value={formData.budget}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">วันที่เริ่มสัญญา</label>
              <input
                required
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">วันที่สิ้นสุดสัญญา</label>
              <input
                required
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-slate-700">พิกัดหน้างาน (Latitude, Longitude)</label>
              <div className="flex gap-2">
                 <input
                  required
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="เช่น 13.7563, 100.5018"
                />
                <button
                  type="button"
                  onClick={handleGetLocation}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 flex items-center gap-2 border border-slate-300"
                >
                  <Locate className="w-4 h-4" /> ดึงตำแหน่งปัจจุบัน
                </button>
              </div>
              <p className="text-xs text-slate-500">คลิกปุ่ม "ดึงตำแหน่งปัจจุบัน" เพื่อใช้พิกัดจากอุปกรณ์ของคุณ</p>
            </div>
          </div>
          
          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
             <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="px-6 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm"
            >
              บันทึกโครงการ
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!selectedProject ? (
        <>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
               <h2 className="text-2xl font-bold text-slate-800">จัดการโครงการ & สัญญา</h2>
               <p className="text-slate-500 text-sm">ติดตามสถานะและบริหารสัญญาโครงการ</p>
            </div>
            <button 
              onClick={() => setIsCreating(true)}
              className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-medium px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Plus className="w-5 h-5" /> สร้างโครงการใหม่
            </button>
          </div>

          <div className="flex space-x-1 bg-slate-200 p-1 rounded-lg w-fit">
              <button 
                  onClick={() => setProjectFilter('active')} 
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${projectFilter === 'active' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
              >
                  <LayoutList className="w-4 h-4" /> โครงการที่ดำเนินการ (Active)
              </button>
              <button 
                  onClick={() => setProjectFilter('history')} 
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${projectFilter === 'history' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
              >
                  <Archive className="w-4 h-4" /> ประวัติโครงการ (History)
              </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredProjects.length === 0 ? (
                <div className="text-center py-12 text-slate-400 bg-white rounded-xl border border-dashed border-slate-300">
                    <Archive className="w-12 h-12 mx-auto mb-2 opacity-20" />
                    <p>ไม่พบข้อมูลโครงการในหมวดนี้</p>
                </div>
            ) : (
                filteredProjects.map(project => (
                <div key={project.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow cursor-pointer relative group" onClick={() => { setSelectedProject(project); setActiveTab('overview'); }}>
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                        <h3 className="text-lg font-bold text-slate-800">{project.name}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(project.status)}`}>
                            {project.status}
                        </span>
                        </div>
                        <p className="text-slate-500 text-sm mt-1">ลูกค้า: {project.customerName} | รหัส: {project.id}</p>
                        <div className="flex items-center gap-1 text-slate-400 text-xs mt-1">
                        <MapPin className="w-3 h-3" /> {project.location || 'ไม่ระบุพิกัด'}
                        </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                        <div className="text-right">
                        <p className="text-xs text-slate-400">มูลค่าสัญญา</p>
                        <p className="font-bold text-slate-800">{project.contractValue.toLocaleString()} บ.</p>
                        </div>
                    </div>
                    </div>
                    
                    <div className="mt-6">
                    <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-500">ความคืบหน้า (แผนงาน)</span>
                        <span className="font-medium text-blue-600">{project.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5">
                        <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${project.progress}%` }}></div>
                    </div>
                    </div>

                    <div className="mt-4 flex gap-4 text-sm text-slate-500">
                        <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" /> เริ่ม: {project.startDate}
                        </div>
                        <div className="flex items-center gap-1">
                            <FileText className="w-4 h-4" /> สิ้นสุด: {project.endDate}
                        </div>
                    </div>
                </div>
                ))
            )}
          </div>
        </>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 min-h-screen flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
                <div>
                     <button onClick={() => setSelectedProject(null)} className="text-sm text-slate-500 hover:text-blue-600 mb-2 flex items-center gap-1">
                        &larr; กลับไปหน้ารวม
                     </button>
                    <h2 className="text-2xl font-bold text-slate-800">{selectedProject.name}</h2>
                    <p className="text-slate-500 text-sm">สัญญาเลขที่: CTR-{selectedProject.id}-2024</p>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={() => setActiveTab('overview')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'overview' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'}`}
                    >
                        ภาพรวมโครงการ
                    </button>
                    <button 
                        onClick={() => setActiveTab('contract')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${activeTab === 'contract' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'}`}
                    >
                        <FileSignature className="w-4 h-4" /> สัญญาอัจฉริยะ (AI)
                    </button>
                </div>
            </div>

            {activeTab === 'overview' ? (
                <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    {/* Progress Comparison Chart (New) */}
                    <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                             <CheckCircle className="w-5 h-5 text-green-600" /> เปรียบเทียบความคืบหน้า (Progress Comparison)
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-slate-400"/> ระยะเวลาตามสัญญา (Time Elapsed)</span>
                                    <span className="font-bold text-slate-600">{calculateTimeProgress(selectedProject.startDate, selectedProject.endDate)}%</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-3">
                                    <div className="bg-slate-400 h-3 rounded-full transition-all duration-500" style={{ width: `${calculateTimeProgress(selectedProject.startDate, selectedProject.endDate)}%` }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="flex items-center gap-1"><ListTodo className="w-4 h-4 text-blue-400"/> ความคืบหน้าของเนื้องานที่คาดหวัง (Expected progress)</span>
                                    <span className="font-bold text-blue-600">{selectedProject.progress}%</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-3">
                                    <div className="bg-blue-600 h-3 rounded-full transition-all duration-500" style={{ width: `${selectedProject.progress}%` }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-purple-400"/> ผลตรวจหน้างาน (Site Inspection)</span>
                                    <span className="font-bold text-purple-600">{selectedProject.inspectionProgress || 0}%</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-3">
                                    <div className="bg-purple-600 h-3 rounded-full transition-all duration-500" style={{ width: `${selectedProject.inspectionProgress || 0}%` }}></div>
                                </div>
                            </div>
                        </div>

                         {/* Site Inspection Input */}
                        <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
                             <div className="flex justify-between items-center mb-2">
                                <h4 className="font-bold text-slate-700 text-sm">บันทึกผลตรวจหน้างาน</h4>
                                {!isUpdatingInspection ? (
                                    <button onClick={() => { setTempInspectionProgress(selectedProject.inspectionProgress || 0); setIsUpdatingInspection(true); }} className="text-xs text-blue-600 hover:underline">แก้ไขผลตรวจ</button>
                                ) : (
                                    <div className="flex gap-2">
                                        <button onClick={() => setIsUpdatingInspection(false)} className="text-xs text-slate-500 hover:text-slate-700">ยกเลิก</button>
                                        <button onClick={handleUpdateInspection} className="text-xs text-green-600 font-bold hover:text-green-700">บันทึก</button>
                                    </div>
                                )}
                             </div>
                             {isUpdatingInspection ? (
                                <div className="flex items-center gap-4">
                                    <input 
                                        type="range" min="0" max="100" 
                                        value={tempInspectionProgress} 
                                        onChange={(e) => setTempInspectionProgress(Number(e.target.value))}
                                        className="flex-1"
                                    />
                                    <span className="font-bold text-purple-600 w-12 text-right">{tempInspectionProgress}%</span>
                                </div>
                             ) : (
                                <p className="text-xs text-slate-500">
                                    ประเมินจากการตรวจสอบหน้างานจริงล่าสุด: <strong className="text-purple-600">{selectedProject.inspectionProgress || 0}%</strong>
                                </p>
                             )}
                        </div>
                    </div>

                    {/* Task & Progress Management */}
                    <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                <ListTodo className="w-5 h-5 text-blue-600" /> การจัดการงวดงาน (Scope of Work)
                            </h3>
                            <div className="text-sm font-medium">
                                น้ำหนักรวม: <span className={`${calculateTotalWeight(selectedProject.tasks || []) === 100 ? 'text-green-600' : 'text-red-600'}`}>
                                    {calculateTotalWeight(selectedProject.tasks || [])}%
                                </span> / 100%
                            </div>
                        </div>

                        {calculateTotalWeight(selectedProject.tasks || []) !== 100 && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-red-700 text-sm">
                                <AlertCircle className="w-4 h-4" /> น้ำหนักรวมของงานต้องเท่ากับ 100% เพื่อการคำนวณที่ถูกต้อง
                            </div>
                        )}

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 text-slate-700 font-medium border-b border-slate-200">
                                    <tr>
                                        <th className="p-3 w-1/2">รายการงาน (Task Name)</th>
                                        <th className="p-3 w-20 text-center">Weight (%)</th>
                                        <th className="p-3 w-32 text-center">Progress (%)</th>
                                        <th className="p-3 w-24 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {(selectedProject.tasks || []).map((task) => (
                                        <tr key={task.id} className="hover:bg-slate-50 group">
                                            <td className="p-3">
                                                {editingTaskId === task.id ? (
                                                    <input 
                                                        type="text" 
                                                        className="w-full border rounded px-2 py-1"
                                                        value={task.name}
                                                        onChange={(e) => handleUpdateTask(task.id, 'name', e.target.value)}
                                                    />
                                                ) : (
                                                    <span className="font-medium text-slate-700">{task.name}</span>
                                                )}
                                            </td>
                                            <td className="p-3 text-center">
                                                {editingTaskId === task.id ? (
                                                     <input 
                                                        type="number" 
                                                        className="w-full border rounded px-2 py-1 text-center"
                                                        value={task.weight}
                                                        onChange={(e) => handleUpdateTask(task.id, 'weight', Number(e.target.value))}
                                                    />
                                                ) : (
                                                    <span className="bg-slate-100 px-2 py-1 rounded text-slate-600">{task.weight}%</span>
                                                )}
                                            </td>
                                            <td className="p-3">
                                                <div className="flex items-center gap-2">
                                                    {editingTaskId === task.id ? (
                                                        <input 
                                                            type="range" min="0" max="100" 
                                                            className="flex-1"
                                                            value={task.progress}
                                                            onChange={(e) => handleUpdateTask(task.id, 'progress', Number(e.target.value))}
                                                        />
                                                    ) : (
                                                        <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                                                            <div 
                                                                className={`h-full rounded-full ${task.progress === 100 ? 'bg-green-500' : 'bg-blue-500'}`} 
                                                                style={{ width: `${task.progress}%` }}
                                                            ></div>
                                                        </div>
                                                    )}
                                                    <span className="text-xs w-8 text-right">{task.progress}%</span>
                                                </div>
                                            </td>
                                            <td className="p-3 text-center">
                                                <div className="flex justify-center gap-2">
                                                     {editingTaskId === task.id ? (
                                                        <button onClick={() => setEditingTaskId(null)} className="p-1 text-green-600 hover:bg-green-50 rounded">
                                                            <Save className="w-4 h-4" />
                                                        </button>
                                                     ) : (
                                                        <button onClick={() => setEditingTaskId(task.id)} className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded">
                                                            <Edit2 className="w-4 h-4" />
                                                        </button>
                                                     )}
                                                    <button onClick={() => handleDeleteTask(task.id)} className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    
                                    {/* Add New Task Row */}
                                    {isAddingTask ? (
                                        <tr className="bg-blue-50">
                                            <td className="p-3">
                                                <input 
                                                    type="text" 
                                                    placeholder="ชื่อรายการงาน..."
                                                    className="w-full border border-blue-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                    value={newTaskData.name}
                                                    onChange={(e) => setNewTaskData({...newTaskData, name: e.target.value})}
                                                    autoFocus
                                                />
                                            </td>
                                            <td className="p-3">
                                                <input 
                                                    type="number" 
                                                    placeholder="%"
                                                    className="w-full border border-blue-300 rounded px-2 py-1 text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                    value={newTaskData.weight || ''}
                                                    onChange={(e) => setNewTaskData({...newTaskData, weight: Number(e.target.value)})}
                                                />
                                            </td>
                                            <td className="p-3 text-center text-slate-400 text-xs">
                                                เริ่มที่ 0%
                                            </td>
                                            <td className="p-3 text-center">
                                                <div className="flex justify-center gap-2">
                                                    <button onClick={handleAddTask} className="p-1 text-white bg-blue-600 rounded hover:bg-blue-700">
                                                        <Plus className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => setIsAddingTask(false)} className="p-1 text-slate-500 bg-white border border-slate-300 rounded hover:bg-slate-100">
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        <tr>
                                            <td colSpan={4} className="p-3 text-center">
                                                <button 
                                                    onClick={() => setIsAddingTask(true)}
                                                    className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 font-medium py-2 px-4 rounded-lg hover:bg-blue-50 transition-colors"
                                                >
                                                    <Plus className="w-4 h-4" /> เพิ่มรายการงาน
                                                </button>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 text-center">
                        <h3 className="text-slate-500 text-sm font-medium mb-2">ความคืบหน้าโครงการรวม</h3>
                        <div className="relative w-32 h-32 mx-auto mb-4 flex items-center justify-center">
                             <svg className="w-full h-full transform -rotate-90">
                                <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-100" />
                                <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="12" fill="transparent" 
                                    className="text-blue-600 transition-all duration-1000 ease-out" 
                                    strokeDasharray={351.86} 
                                    strokeDashoffset={351.86 - (351.86 * selectedProject.progress / 100)} 
                                />
                             </svg>
                             <span className="absolute text-2xl font-bold text-slate-800">{selectedProject.progress}%</span>
                        </div>
                        <p className="text-xs text-slate-400">คำนวณจากน้ำหนักงานจริง</p>
                    </div>

                    {/* Contract Details and Actions */}
                    <div className="bg-white p-4 rounded-xl border border-slate-200">
                        <h3 className="font-bold text-slate-800 mb-3 border-b pb-2">รายละเอียดสัญญา</h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-slate-500">มูลค่าโครงการ</span>
                                <span className="font-semibold">{selectedProject.contractValue.toLocaleString()} บ.</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">วันที่เริ่ม</span>
                                <span className="font-semibold">{selectedProject.startDate}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">วันที่สิ้นสุด</span>
                                <span className="font-semibold">{selectedProject.endDate}</span>
                            </div>
                        </div>

                        {/* Project Actions */}
                        <div className="mt-6 space-y-2 border-t pt-4">
                            <h4 className="font-bold text-slate-700 text-sm mb-2">การจัดการสถานะ</h4>
                            {selectedProject.status !== ProjectStatus.COMPLETED && selectedProject.status !== ProjectStatus.CANCELLED && (
                                <>
                                    <button 
                                        onClick={() => {
                                            if(confirm('คุณแน่ใจหรือไม่ที่จะปิดโครงการนี้เป็น "เสร็จสมบูรณ์"? โครงการจะถูกย้ายไปที่ประวัติ')) {
                                                const updated = { ...selectedProject, status: ProjectStatus.COMPLETED };
                                                setSelectedProject(updated);
                                                if (onUpdateProject) onUpdateProject(updated);
                                            }
                                        }}
                                        className="w-full py-2 bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 text-sm font-medium flex items-center justify-center gap-2"
                                    >
                                        <CheckCircle className="w-4 h-4" /> ปิดโครงการ (Mark as Completed)
                                    </button>
                                    
                                    <button 
                                        onClick={() => {
                                            if(confirm('คุณแน่ใจหรือไม่ที่จะยกเลิกสัญญานี้? การดำเนินการนี้ไม่สามารถย้อนกลับได้ง่าย')) {
                                                const updated = { ...selectedProject, status: ProjectStatus.CANCELLED };
                                                setSelectedProject(updated);
                                                if (onUpdateProject) onUpdateProject(updated);
                                            }
                                        }}
                                        className="w-full py-2 bg-slate-50 text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-100 text-sm font-medium"
                                    >
                                        ยกเลิกสัญญา
                                    </button>
                                </>
                            )}
                            
                            <button 
                                onClick={() => {
                                    onDeleteProject(selectedProject.id);
                                    setSelectedProject(null);
                                }}
                                className="w-full py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 text-sm font-medium flex items-center justify-center gap-2"
                            >
                                <Trash2 className="w-4 h-4" /> ลบโครงการ (Delete Project)
                            </button>
                        </div>
                    </div>

                     {/* Issues Widget (Updated with CRUD) */}
                     <div className="border border-slate-200 rounded-lg p-4 bg-white">
                        <div className="flex justify-between items-center mb-3">
                             <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5 text-red-500" /> ปัญหาที่พบ
                            </h3>
                            <button onClick={() => setIsAddingIssue(true)} className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-2 py-1 rounded">
                                + เพิ่ม
                            </button>
                        </div>
                        
                        {isAddingIssue && (
                            <div className="mb-4 p-3 bg-slate-50 border rounded-lg space-y-2">
                                <input 
                                    type="text" 
                                    placeholder="รายละเอียดปัญหา..."
                                    className="w-full text-sm border rounded p-1.5"
                                    value={newIssueData.description}
                                    onChange={e => setNewIssueData({...newIssueData, description: e.target.value})}
                                />
                                <div className="flex gap-2">
                                    <select 
                                        className="text-xs border rounded p-1"
                                        value={newIssueData.severity}
                                        onChange={e => setNewIssueData({...newIssueData, severity: e.target.value as any})}
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                    </select>
                                    <select 
                                        className="text-xs border rounded p-1"
                                        value={newIssueData.status}
                                        onChange={e => setNewIssueData({...newIssueData, status: e.target.value as any})}
                                    >
                                        <option value="Open">Open</option>
                                        <option value="Resolved">Resolved</option>
                                    </select>
                                </div>
                                <div className="flex justify-end gap-2 mt-2">
                                    <button onClick={() => setIsAddingIssue(false)} className="text-xs text-slate-500">ยกเลิก</button>
                                    <button onClick={handleSaveNewIssue} className="text-xs bg-red-600 text-white px-3 py-1 rounded">บันทึก</button>
                                </div>
                            </div>
                        )}

                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {issues.filter(i => i.projectId === selectedProject.id).length === 0 && !isAddingIssue ? (
                                <p className="text-sm text-slate-400">ไม่พบปัญหา</p>
                            ) : (
                                issues.filter(i => i.projectId === selectedProject.id).map(issue => (
                                    <div key={issue.id} className="p-3 bg-red-50 border-l-4 border-red-500 rounded text-sm relative group">
                                        {editingIssueId === issue.id ? (
                                             <div className="space-y-2">
                                                <input 
                                                    type="text" 
                                                    className="w-full text-sm border rounded p-1"
                                                    value={issue.description}
                                                    onChange={e => handleUpdateExistingIssue(issue.id, { description: e.target.value })}
                                                />
                                                <div className="flex gap-2">
                                                    <select 
                                                        className="text-xs border rounded p-1"
                                                        value={issue.severity}
                                                        onChange={e => handleUpdateExistingIssue(issue.id, { severity: e.target.value as any })}
                                                    >
                                                        <option value="Low">Low</option>
                                                        <option value="Medium">Medium</option>
                                                        <option value="High">High</option>
                                                    </select>
                                                    <select 
                                                        className="text-xs border rounded p-1"
                                                        value={issue.status}
                                                        onChange={e => handleUpdateExistingIssue(issue.id, { status: e.target.value as any })}
                                                    >
                                                        <option value="Open">Open</option>
                                                        <option value="Resolved">Resolved</option>
                                                    </select>
                                                    <button onClick={() => setEditingIssueId(null)} className="text-xs text-green-600 ml-auto">เสร็จสิ้น</button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <p className="font-medium text-red-900 pr-6">{issue.description}</p>
                                                <div className="flex justify-between mt-2 text-xs text-red-700">
                                                    <span>ระดับ: {issue.severity}</span>
                                                    <span>{issue.status}</span>
                                                </div>
                                                <div className="absolute top-2 right-2 hidden group-hover:flex gap-1">
                                                    <button onClick={() => setEditingIssueId(issue.id)} className="p-1 hover:bg-red-200 rounded text-slate-500">
                                                        <Edit2 className="w-3 h-3" />
                                                    </button>
                                                    <button onClick={() => onDeleteIssue && onDeleteIssue(issue.id)} className="p-1 hover:bg-red-200 rounded text-red-500">
                                                        <Trash2 className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                     </div>
                </div>
                </div>
            ) : (
                <div className="p-6 h-full flex flex-col">
                    <div className="flex gap-4 border-b border-slate-200 mb-6">
                        <button 
                            onClick={() => setContractMode('create')}
                            className={`pb-2 px-1 text-sm font-medium border-b-2 transition-colors ${contractMode === 'create' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                        >
                            สร้างสัญญาใหม่ (Generative AI)
                        </button>
                        <button 
                            onClick={() => setContractMode('analyze')}
                            className={`pb-2 px-1 text-sm font-medium border-b-2 transition-colors ${contractMode === 'analyze' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                        >
                            วิเคราะห์สัญญาเดิม (Upload & Analyze)
                        </button>
                    </div>

                    {contractMode === 'create' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
                            <div className="space-y-4 flex flex-col">
                                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                                    <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                                        <Bot className="w-5 h-5 text-purple-600" /> กำหนดเงื่อนไขสัญญา
                                    </h3>
                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 block mb-1">ผู้ว่าจ้าง (Employer)</label>
                                            <input type="text" readOnly value={selectedProject.customerName} className="w-full p-2 bg-white border rounded text-sm text-slate-600" />
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 block mb-1">ผู้รับจ้าง (Contractor)</label>
                                            <input type="text" readOnly value="บริษัท FirstArthur จำกัด" className="w-full p-2 bg-white border rounded text-sm text-slate-600" />
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 block mb-1">เงื่อนไขเพิ่มเติม/งวดงาน/ค่าปรับ (Terms & Conditions)</label>
                                            <textarea 
                                                rows={8} 
                                                className="w-full p-2 bg-white border rounded text-sm focus:outline-none focus:border-blue-500"
                                                placeholder="ระบุรายละเอียด เช่น แบ่งงวดงานเป็น 4 งวด, ค่าปรับวันละ 0.1%, การรับประกันผลงาน 2 ปี..."
                                                value={contractTerms}
                                                onChange={(e) => setContractTerms(e.target.value)}
                                            ></textarea>
                                        </div>
                                        <button 
                                            onClick={handleGenerateContract}
                                            disabled={isGenerating}
                                            className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
                                        >
                                            {isGenerating ? 'กำลังร่างสัญญา...' : (
                                                <>
                                                    <Bot className="w-4 h-4" /> ร่างสัญญาด้วย AI
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col h-full bg-slate-50 rounded-lg border border-slate-200 overflow-hidden">
                                <div className="p-3 bg-white border-b flex justify-between items-center">
                                    <span className="font-bold text-slate-700 text-sm">ตัวอย่างสัญญา (Draft Preview)</span>
                                    {generatedContract && (
                                        <div className="flex gap-2">
                                            <button 
                                                onClick={() => downloadTextAsFile(generatedContract, `Contract_${selectedProject.id}.doc`)}
                                                className="text-xs flex items-center gap-1 text-blue-600 hover:bg-blue-50 px-2 py-1 rounded"
                                            >
                                                <FileText className="w-3 h-3" /> DOCX
                                            </button>
                                            <button 
                                                onClick={() => window.print()}
                                                className="text-xs flex items-center gap-1 text-slate-600 hover:bg-slate-50 px-2 py-1 rounded"
                                            >
                                                <Printer className="w-3 h-3" /> PDF/Print
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 p-4 overflow-y-auto font-mono text-sm bg-white whitespace-pre-wrap">
                                    {generatedContract ? generatedContract : (
                                        <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                            <FileText className="w-12 h-12 mb-2 opacity-50" />
                                            <p>สัญญาร่างจะปรากฏที่นี่</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
                             <div className="space-y-4 flex flex-col">
                                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                                    <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                                        <Upload className="w-5 h-5 text-blue-600" /> อัปโหลดสัญญาเพื่อวิเคราะห์
                                    </h3>
                                    <div className="space-y-4">
                                        <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:bg-slate-100 transition-colors relative">
                                            <input 
                                                type="file" 
                                                accept=".txt,.md,.doc,.docx" // Note: Real docx parsing needs library, here we use simple text/simulated
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                                onChange={handleFileUpload}
                                            />
                                            <FileText className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                                            <p className="text-sm text-slate-600">คลิกเพื่ออัปโหลดไฟล์ (.txt, .md)</p>
                                            <p className="text-xs text-slate-400 mt-1">หรือลากไฟล์มาวางที่นี่</p>
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium text-slate-500 block mb-1">หรือวางข้อความสัญญาที่นี่</label>
                                            <textarea 
                                                rows={6} 
                                                className="w-full p-2 bg-white border rounded text-sm focus:outline-none focus:border-blue-500"
                                                placeholder="วางข้อความจากไฟล์สัญญา..."
                                                value={analysisText}
                                                onChange={(e) => setAnalysisText(e.target.value)}
                                            ></textarea>
                                        </div>
                                        <button 
                                            onClick={handleAnalyzeContract}
                                            disabled={isAnalyzing || !analysisText}
                                            className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
                                        >
                                             {isAnalyzing ? 'กำลังวิเคราะห์...' : (
                                                <>
                                                    <Bot className="w-4 h-4" /> วิเคราะห์ความเสี่ยงด้วย AI
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col h-full bg-slate-50 rounded-lg border border-slate-200 overflow-hidden">
                                <div className="p-3 bg-white border-b">
                                    <span className="font-bold text-slate-700 text-sm">ผลการวิเคราะห์ (Analysis Result)</span>
                                </div>
                                <div className="flex-1 p-4 overflow-y-auto text-sm bg-white">
                                    {contractAnalysisResult ? (
                                        <div className="prose prose-sm max-w-none whitespace-pre-line text-slate-700">
                                            {contractAnalysisResult}
                                        </div>
                                    ) : (
                                        <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                            <Bot className="w-12 h-12 mb-2 opacity-50" />
                                            <p>ผลการวิเคราะห์จะปรากฏที่นี่</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
      )}
    </div>
  );
};

export default ProjectModule;