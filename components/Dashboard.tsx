import React, { useState } from 'react';
import { Project, Issue, FinancialRecord } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Sparkles, TrendingUp, AlertCircle, DollarSign, Clock } from 'lucide-react';
import { analyzeProjectHealth } from '../services/geminiService';

interface DashboardProps {
  projects: Project[];
  issues: Issue[];
  finance: FinancialRecord[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const Dashboard: React.FC<DashboardProps> = ({ projects, issues, finance }) => {
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const totalBudget = projects.reduce((acc, p) => acc + p.budget, 0);
  const totalExpense = projects.reduce((acc, p) => acc + p.expenses, 0);
  const openIssues = issues.filter(i => i.status === 'Open').length;
  const activeProjects = projects.filter(p => p.status === 'In Progress').length;

  const projectStatusData = [
    { name: 'In Progress', value: projects.filter(p => p.status === 'In Progress').length },
    { name: 'Planning', value: projects.filter(p => p.status === 'Planning').length },
    { name: 'Completed', value: projects.filter(p => p.status === 'Completed').length },
    { name: 'Delayed', value: projects.filter(p => p.status === 'Delayed').length },
  ];

  const handleAIAnalysis = async () => {
    setIsAnalyzing(true);
    // Analyze the first active project as a demo
    const targetProject = projects.find(p => p.status === 'In Progress') || projects[0];
    const relatedIssues = issues.filter(i => i.projectId === targetProject.id);
    const relatedFinance = finance.filter(f => f.projectId === targetProject.id);
    
    const result = await analyzeProjectHealth(targetProject, relatedIssues, relatedFinance);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">ภาพรวมโครงการ (Dashboard)</h2>
        <button 
          onClick={handleAIAnalysis}
          disabled={isAnalyzing}
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
        >
          <Sparkles className="w-5 h-5" />
          {isAnalyzing ? 'กำลังวิเคราะห์...' : 'วิเคราะห์ด้วย FirstArthur AI'}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-slate-500 mb-1">โครงการที่ดำเนินการอยู่</p>
              <h3 className="text-3xl font-bold text-slate-800">{activeProjects}</h3>
            </div>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 text-xs text-green-600 flex items-center gap-1">
            <span className="font-medium">จากทั้งหมด {projects.length} โครงการ</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-slate-500 mb-1">งบประมาณรวม</p>
              <h3 className="text-3xl font-bold text-slate-800">{(totalBudget / 1000000).toFixed(1)}M</h3>
            </div>
            <div className="p-2 bg-green-50 text-green-600 rounded-lg">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 text-xs text-slate-500">
            ใช้จ่ายไปแล้ว {(totalExpense / 1000000).toFixed(1)}M
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-slate-500 mb-1">ปัญหาที่รอแก้ไข</p>
              <h3 className="text-3xl font-bold text-red-600">{openIssues}</h3>
            </div>
            <div className="p-2 bg-red-50 text-red-600 rounded-lg">
              <AlertCircle className="w-6 h-6" />
            </div>
          </div>
           <div className="mt-4 text-xs text-slate-500">
            ความเสี่ยงระดับสูง: {issues.filter(i => i.severity === 'High').length}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
           <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-slate-500 mb-1">ประสิทธิภาพเวลา</p>
              <h3 className="text-3xl font-bold text-orange-500">85%</h3>
            </div>
            <div className="p-2 bg-orange-50 text-orange-600 rounded-lg">
              <Clock className="w-6 h-6" />
            </div>
          </div>
           <div className="mt-4 text-xs text-slate-500">
            เฉลี่ยตามแผนงาน
          </div>
        </div>
      </div>

      {/* AI Analysis Result */}
      {aiAnalysis && (
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100 animate-fade-in">
          <div className="flex items-center gap-2 mb-3">
             <Sparkles className="w-5 h-5 text-indigo-600" />
             <h3 className="font-bold text-indigo-800">ผลการวิเคราะห์จาก AI</h3>
          </div>
          <div className="prose prose-sm text-slate-700 whitespace-pre-line">
            {aiAnalysis}
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4">ความคืบหน้าโครงการ (Progress)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projects}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="id" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="progress" fill="#3b82f6" name="ความคืบหน้า (%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4">สถานะโครงการ</h3>
          <div className="h-80 flex items-center justify-center">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={projectStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {projectStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;