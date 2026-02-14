import React, { useState } from 'react';
import { Material, Machine } from '../types';
import { Package, Truck, PenTool as Tool, AlertCircle } from 'lucide-react';

interface ResourceModuleProps {
  materials: Material[];
  machines: Machine[];
}

const ResourceModule: React.FC<ResourceModuleProps> = ({ materials, machines }) => {
  const [activeTab, setActiveTab] = useState<'materials' | 'machines' | 'equipment'>('materials');

  const machinesList = machines.filter(m => m.type === 'Heavy');
  const equipmentList = machines.filter(m => m.type === 'Light');

  return (
    <div className="space-y-6">
       <h2 className="text-2xl font-bold text-slate-800">การจัดการทรัพยากร (Resource Management)</h2>

       <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div onClick={() => setActiveTab('materials')} className={`p-4 rounded-xl border cursor-pointer transition-all ${activeTab === 'materials' ? 'bg-blue-50 border-blue-500 shadow-sm' : 'bg-white border-slate-200 hover:border-blue-300'}`}>
              <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><Package className="w-5 h-5"/></div>
                  <h3 className="font-bold text-slate-700">วัสดุก่อสร้าง</h3>
              </div>
              <p className="text-xs text-slate-500">ปูน, ทราย, หิน, สายไฟ, ท่อ</p>
          </div>
          <div onClick={() => setActiveTab('machines')} className={`p-4 rounded-xl border cursor-pointer transition-all ${activeTab === 'machines' ? 'bg-orange-50 border-orange-500 shadow-sm' : 'bg-white border-slate-200 hover:border-orange-300'}`}>
              <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-orange-100 text-orange-600 rounded-lg"><Truck className="w-5 h-5"/></div>
                  <h3 className="font-bold text-slate-700">เครื่องจักรหนัก</h3>
              </div>
              <p className="text-xs text-slate-500">รถแม็คโคร, รถเครน</p>
          </div>
          <div onClick={() => setActiveTab('equipment')} className={`p-4 rounded-xl border cursor-pointer transition-all ${activeTab === 'equipment' ? 'bg-yellow-50 border-yellow-500 shadow-sm' : 'bg-white border-slate-200 hover:border-yellow-300'}`}>
              <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-yellow-100 text-yellow-600 rounded-lg"><Tool className="w-5 h-5"/></div>
                  <h3 className="font-bold text-slate-700">อุปกรณ์ก่อสร้าง</h3>
              </div>
              <p className="text-xs text-slate-500">นั่งร้าน, บันได</p>
          </div>
       </div>

       <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          {activeTab === 'materials' && (
              <div>
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-bold text-slate-800">คลังวัสดุ (Inventory)</h3>
                      <button className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700">เบิก/รับ วัสดุ</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-slate-600 text-sm">
                            <tr>
                                <th className="p-3">ชื่อวัสดุ</th>
                                <th className="p-3">หมวดหมู่</th>
                                <th className="p-3 text-right">คงเหลือ</th>
                                <th className="p-3">หน่วย</th>
                                <th className="p-3">สถานะ</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {materials.map(m => (
                                <tr key={m.id} className="border-b border-slate-100">
                                    <td className="p-3 font-medium">{m.name}</td>
                                    <td className="p-3"><span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-xs">{m.category}</span></td>
                                    <td className="p-3 text-right font-mono">{m.quantity}</td>
                                    <td className="p-3 text-slate-500">{m.unit}</td>
                                    <td className="p-3">
                                        {m.quantity <= m.minThreshold ? (
                                            <span className="flex items-center gap-1 text-red-600 text-xs font-bold">
                                                <AlertCircle className="w-3 h-3" /> ใกล้หมด
                                            </span>
                                        ) : (
                                            <span className="text-green-600 text-xs font-bold">ปกติ</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                  </div>
              </div>
          )}

          {activeTab === 'machines' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {machinesList.map(m => (
                      <div key={m.id} className="border border-slate-200 rounded-lg p-4 flex justify-between items-center">
                          <div>
                              <h4 className="font-bold text-slate-800">{m.name}</h4>
                              <p className="text-xs text-slate-500">ID: {m.id}</p>
                          </div>
                          <div className="text-right">
                              <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                                  m.status === 'Available' ? 'bg-green-100 text-green-700' :
                                  m.status === 'In Use' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'
                              }`}>
                                  {m.status}
                              </span>
                              {m.assignedProject && <p className="text-xs text-slate-500 mt-1">@ {m.assignedProject}</p>}
                          </div>
                      </div>
                  ))}
              </div>
          )}

        {activeTab === 'equipment' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {equipmentList.map(m => (
                      <div key={m.id} className="border border-slate-200 rounded-lg p-4 flex justify-between items-center bg-yellow-50/30">
                          <div>
                              <h4 className="font-bold text-slate-800">{m.name}</h4>
                              <p className="text-xs text-slate-500">Type: Light Equipment</p>
                          </div>
                          <div className="text-right">
                              <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                                  m.status === 'Available' ? 'bg-green-100 text-green-700' :
                                  'bg-blue-100 text-blue-700'
                              }`}>
                                  {m.status}
                              </span>
                              {m.assignedProject && <p className="text-xs text-slate-500 mt-1">@ {m.assignedProject}</p>}
                          </div>
                      </div>
                  ))}
              </div>
          )}
       </div>
    </div>
  );
};

export default ResourceModule;