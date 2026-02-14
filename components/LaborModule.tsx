import React from 'react';
import { Employee } from '../types';
import { User, Home, BookOpen, GraduationCap } from 'lucide-react';

interface LaborModuleProps {
  employees: Employee[];
}

const LaborModule: React.FC<LaborModuleProps> = ({ employees }) => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">การจัดการแรงงานและบุคคลากร</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Worker List */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-indigo-600" /> รายชื่อคนงาน
            </h3>
            <div className="space-y-3">
                {employees.map(emp => (
                    <div key={emp.id} className="flex items-center justify-between p-3 border border-slate-100 rounded-lg hover:bg-slate-50">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500">
                                {emp.name.charAt(0)}
                            </div>
                            <div>
                                <p className="font-medium text-slate-800">{emp.name}</p>
                                <p className="text-xs text-slate-500">{emp.role} • {emp.skillLevel}</p>
                            </div>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded ${emp.trainingStatus === 'Up to Date' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {emp.trainingStatus}
                        </span>
                    </div>
                ))}
            </div>
             <button className="w-full mt-4 py-2 text-sm text-indigo-600 bg-indigo-50 rounded hover:bg-indigo-100">จัดการข้อมูลพนักงาน</button>
        </div>

        {/* Accommodation */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
             <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Home className="w-5 h-5 text-orange-600" /> ที่พักคนงาน
            </h3>
            <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-orange-50 rounded-lg border border-orange-100">
                    <p className="text-sm text-orange-800 font-bold mb-1">บ้านพักโซน A</p>
                    <p className="text-xs text-slate-600">ความจุ: 20/20 (เต็ม)</p>
                    <div className="w-full bg-orange-200 h-1.5 rounded-full mt-2">
                        <div className="bg-orange-500 h-1.5 rounded-full" style={{width: '100%'}}></div>
                    </div>
                </div>
                <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                    <p className="text-sm text-green-800 font-bold mb-1">บ้านพักโซน B</p>
                    <p className="text-xs text-slate-600">ความจุ: 12/20 (ว่าง 8)</p>
                     <div className="w-full bg-green-200 h-1.5 rounded-full mt-2">
                        <div className="bg-green-500 h-1.5 rounded-full" style={{width: '60%'}}></div>
                    </div>
                </div>
            </div>
             <div className="mt-4 p-3 bg-slate-50 rounded text-sm text-slate-600">
                <p>การจัดการสาธารณูปโภค: <strong>ปกติ</strong></p>
                <p>รอบทำความสะอาดถัดไป: <strong>25 ต.ค. 2024</strong></p>
            </div>
        </div>

        {/* Training */}
         <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
             <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-purple-600" /> การจัดการการอบรม (Safety & Skills)
            </h3>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b border-slate-200">
                            <th className="pb-2 font-medium">หัวข้ออบรม</th>
                            <th className="pb-2 font-medium">วันที่</th>
                            <th className="pb-2 font-medium">ผู้เข้าร่วม</th>
                            <th className="pb-2 font-medium">สถานะ</th>
                        </tr>
                    </thead>
                    <tbody className="text-slate-600">
                        <tr className="border-b border-slate-100">
                            <td className="py-3">ความปลอดภัยในการทำงานบนที่สูง</td>
                            <td className="py-3">2024-10-15</td>
                            <td className="py-3">ทีมงานนั่งร้าน (15 คน)</td>
                            <td className="py-3 text-green-600">เสร็จสิ้น</td>
                        </tr>
                        <tr>
                            <td className="py-3">การใช้งานรถเครนเบื้องต้น</td>
                            <td className="py-3">2024-11-01</td>
                            <td className="py-3">ผู้ควบคุมเครื่องจักร (5 คน)</td>
                            <td className="py-3 text-orange-600">กำลังจะถึง</td>
                        </tr>
                    </tbody>
                </table>
            </div>
         </div>
      </div>
    </div>
  );
};

export default LaborModule;