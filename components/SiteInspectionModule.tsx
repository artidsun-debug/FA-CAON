import React, { useState } from 'react';
import { Project, SiteInspection, DailyTask } from '../types';
import { Calendar, Plus, Camera, Image as ImageIcon, X, Check, Save, ClipboardCheck } from 'lucide-react';

interface SiteInspectionModuleProps {
  projects: Project[];
  inspections: SiteInspection[];
  onAddInspection: (inspection: SiteInspection) => void;
}

const SiteInspectionModule: React.FC<SiteInspectionModuleProps> = ({ projects, inspections, onAddInspection }) => {
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [isCreating, setIsCreating] = useState(false);
  const [selectedInspection, setSelectedInspection] = useState<SiteInspection | null>(null);

  // New Inspection Form State
  const [newInspection, setNewInspection] = useState<Partial<SiteInspection>>({
    date: new Date().toISOString().split('T')[0],
    inspectorName: '',
    progressRating: 0,
    dailyTasks: [],
    images: [],
    notes: ''
  });

  const [newTaskInput, setNewTaskInput] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      
      files.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setNewInspection(prev => ({
            ...prev,
            images: [...(prev.images || []), reader.result as string]
          }));
        };
        reader.readAsDataURL(file as Blob);
      });
    }
  };

  const handleAddTask = () => {
    if (!newTaskInput.trim()) return;
    const task: DailyTask = {
      id: `DT${Date.now()}`,
      description: newTaskInput,
      status: 'Complete'
    };
    setNewInspection(prev => ({
      ...prev,
      dailyTasks: [...(prev.dailyTasks || []), task]
    }));
    setNewTaskInput('');
  };

  const handleRemoveTask = (taskId: string) => {
    setNewInspection(prev => ({
      ...prev,
      dailyTasks: prev.dailyTasks?.filter(t => t.id !== taskId)
    }));
  };

  const handleSubmit = () => {
    if (!selectedProject || !newInspection.date || !newInspection.inspectorName) return;

    const inspection: SiteInspection = {
      id: `INS${Date.now()}`,
      projectId: selectedProject,
      date: newInspection.date!,
      inspectorName: newInspection.inspectorName!,
      progressRating: newInspection.progressRating || 0,
      dailyTasks: newInspection.dailyTasks || [],
      images: newInspection.images || [],
      notes: newInspection.notes || ''
    };

    onAddInspection(inspection);
    setIsCreating(false);
    setNewInspection({
      date: new Date().toISOString().split('T')[0],
      inspectorName: '',
      progressRating: 0,
      dailyTasks: [],
      images: [],
      notes: ''
    });
  };

  const filteredInspections = selectedProject 
    ? inspections.filter(i => i.projectId === selectedProject) 
    : inspections;

  if (isCreating) {
    return (
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border border-slate-100">
        <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">บันทึกผลการตรวจหน้างาน (New Inspection)</h2>
          <button onClick={() => setIsCreating(false)} className="text-slate-500 hover:text-slate-700">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">โครงการ</label>
              <select 
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                disabled={!!selectedProject && !isCreating}
              >
                <option value="">-- เลือกโครงการ --</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">วันที่ตรวจสอบ</label>
              <input 
                type="date" 
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                value={newInspection.date}
                onChange={(e) => setNewInspection({...newInspection, date: e.target.value})}
              />
            </div>
             <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">ผู้ตรวจสอบ</label>
              <input 
                type="text" 
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                placeholder="ชื่อ-สกุล ผู้ตรวจสอบ"
                value={newInspection.inspectorName}
                onChange={(e) => setNewInspection({...newInspection, inspectorName: e.target.value})}
              />
            </div>
             <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">ประเมินความคืบหน้าวันนี้ (%)</label>
              <div className="flex items-center gap-4">
                 <input 
                  type="range" min="0" max="100" 
                  className="flex-1"
                  value={newInspection.progressRating}
                  onChange={(e) => setNewInspection({...newInspection, progressRating: Number(e.target.value)})}
                />
                <span className="font-bold text-blue-600 w-12 text-right">{newInspection.progressRating}%</span>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-100">
             <h3 className="font-bold text-slate-800">รายการเนื้องานที่ทำวันนี้ (Daily Tasks)</h3>
             <div className="flex gap-2">
               <input 
                type="text" 
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg"
                placeholder="ระบุรายละเอียดงาน..."
                value={newTaskInput}
                onChange={(e) => setNewTaskInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
               />
               <button onClick={handleAddTask} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                 <Plus className="w-4 h-4" /> เพิ่มรายการ
               </button>
             </div>
             <ul className="space-y-2">
               {newInspection.dailyTasks?.map((task) => (
                 <li key={task.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-200">
                   <div className="flex items-center gap-3">
                     <div className="p-1 bg-green-100 rounded-full text-green-600">
                       <Check className="w-3 h-3" />
                     </div>
                     <span className="text-sm text-slate-700">{task.description}</span>
                   </div>
                   <button onClick={() => handleRemoveTask(task.id)} className="text-slate-400 hover:text-red-500">
                     <X className="w-4 h-4" />
                   </button>
                 </li>
               ))}
               {(!newInspection.dailyTasks || newInspection.dailyTasks.length === 0) && (
                 <p className="text-sm text-slate-400 italic text-center py-2">ยังไม่มีรายการงาน</p>
               )}
             </ul>
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-100">
             <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-blue-600" /> รูปภาพหน้างาน (Site Photos)
             </h3>
             <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors relative">
                <input 
                  type="file" 
                  multiple 
                  accept="image/*"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  onChange={handleFileChange}
                />
                <Camera className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-slate-500 font-medium">คลิกเพื่ออัปโหลดรูปภาพ</p>
                <p className="text-xs text-slate-400 mt-1">สามารถเลือกได้หลายไฟล์</p>
             </div>
             
             {newInspection.images && newInspection.images.length > 0 && (
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                 {newInspection.images.map((img, idx) => (
                   <div key={idx} className="relative group aspect-square bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                      <img src={img} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                      <button 
                        onClick={() => setNewInspection(prev => ({...prev, images: prev.images?.filter((_, i) => i !== idx)}))}
                        className="absolute top-1 right-1 bg-black bg-opacity-50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                   </div>
                 ))}
               </div>
             )}
          </div>

          <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">หมายเหตุเพิ่มเติม</label>
              <textarea 
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                rows={3}
                value={newInspection.notes}
                onChange={(e) => setNewInspection({...newInspection, notes: e.target.value})}
              />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
             <button
              onClick={() => setIsCreating(false)}
              className="px-6 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
            >
              ยกเลิก
            </button>
            <button
              onClick={handleSubmit}
              disabled={!selectedProject}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm disabled:opacity-50 flex items-center gap-2"
            >
              <Save className="w-4 h-4" /> บันทึกผลการตรวจ
            </button>
          </div>
        </div>
      </div>
    );
  }

  // List View
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">การตรวจหน้างาน (Site Inspection)</h2>
          <p className="text-slate-500 text-sm">บันทึกภาพถ่ายและรายละเอียดงานก่อสร้างประจำวัน</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus className="w-5 h-5" /> บันทึกผลตรวจใหม่
        </button>
      </div>

      <div className="flex gap-4 items-center bg-white p-4 rounded-lg shadow-sm border border-slate-100">
        <span className="text-sm font-medium text-slate-700">กรองตามโครงการ:</span>
        <select 
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm min-w-[200px]"
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
        >
          <option value="">ทั้งหมด</option>
          {projects.map(p => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredInspections.map((inspection) => {
           const project = projects.find(p => p.id === inspection.projectId);
           return (
             <div key={inspection.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
               <div className="h-48 bg-slate-100 relative">
                 {inspection.images && inspection.images.length > 0 ? (
                   <img src={inspection.images[0]} alt="Inspection Cover" className="w-full h-full object-cover" />
                 ) : (
                   <div className="w-full h-full flex items-center justify-center text-slate-400">
                     <ImageIcon className="w-12 h-12 opacity-50" />
                   </div>
                 )}
                 <div className="absolute top-2 right-2 bg-white bg-opacity-90 px-2 py-1 rounded text-xs font-bold shadow-sm">
                   {inspection.images.length} รูป
                 </div>
               </div>
               
               <div className="p-4">
                 <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-slate-800 line-clamp-1" title={project?.name}>{project?.name}</h3>
                    <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full whitespace-nowrap">{inspection.date}</span>
                 </div>
                 
                 <p className="text-sm text-slate-500 mb-3 flex items-center gap-1">
                   <Calendar className="w-3 h-3" /> ผู้ตรวจ: {inspection.inspectorName}
                 </p>

                 <div className="space-y-2 mb-4">
                    {inspection.dailyTasks.slice(0, 2).map(task => (
                      <div key={task.id} className="text-xs flex items-center gap-2 text-slate-600">
                         <Check className="w-3 h-3 text-green-500" /> {task.description}
                      </div>
                    ))}
                    {inspection.dailyTasks.length > 2 && (
                      <p className="text-xs text-slate-400 pl-5">+{inspection.dailyTasks.length - 2} รายการอื่นๆ</p>
                    )}
                 </div>

                 <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-xs font-medium text-slate-500">ความคืบหน้าหน้างาน</span>
                    <span className="text-sm font-bold text-blue-600">{inspection.progressRating}%</span>
                 </div>
               </div>
             </div>
           );
        })}
        {filteredInspections.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-400">
             <ClipboardCheck className="w-12 h-12 mx-auto mb-2 opacity-50" />
             <p>ไม่พบรายการตรวจสอบ</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SiteInspectionModule;