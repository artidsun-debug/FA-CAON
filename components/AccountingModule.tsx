import React, { useState } from 'react';
import { FinancialRecord, Project, Quotation, QuotationItem } from '../types';
import { Plus, Download, FileText, Printer, ArrowLeft, Trash2, Edit } from 'lucide-react';
import { MOCK_QUOTATIONS } from '../constants';

interface AccountingModuleProps {
  finance: FinancialRecord[];
  projects: Project[];
}

const AccountingModule: React.FC<AccountingModuleProps> = ({ finance, projects }) => {
  const [activeTab, setActiveTab] = useState<'income' | 'expense' | 'quotes'>('income');
  const [quotationMode, setQuotationMode] = useState<'list' | 'view' | 'create'>('list');
  const [selectedQuotation, setSelectedQuotation] = useState<Quotation | null>(null);
  const [quotations, setQuotations] = useState<Quotation[]>(MOCK_QUOTATIONS);

  // Helper to format currency
  const fmt = (num: number) => num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  
  // Calculate Item Totals
  const calculateItem = (item: QuotationItem) => {
    const area = item.width * item.length;
    // If it's a lump sum item (width/length = 0), use quantity * cost directly. 
    // If dimensions exist, use dimensions * quantity * cost.
    // Based on PDF: Row 1.1: Size 7.3815 (which is 2.85*2.59). Mat 2200. Total 16239.30 (7.3815*2200).
    // So if width/length > 0, Area is used.
    
    const size = (item.width && item.length) ? (item.width * item.length) : item.quantity;
    const matTotal = (item.width && item.length) ? (size * item.materialCost) : (item.materialCost * item.quantity);
    const laborTotal = (item.width && item.length) ? (size * item.laborCost) : (item.laborCost * item.quantity);
    
    return { size, matTotal, laborTotal, total: matTotal + laborTotal };
  };

  const getProjectName = (id: string) => projects.find(p => p.id === id)?.name || id;

  const filteredRecords = finance.filter(f => 
    activeTab === 'income' ? f.type === 'Income' : 
    activeTab === 'expense' ? f.type === 'Expense' : true
  );

  const handlePrint = () => {
    window.print();
  };

  const handleCreateQuotation = () => {
    const newQuote: Quotation = {
        id: `Q${Date.now()}`,
        projectId: '',
        documentNo: `QT-${new Date().getFullYear()}${Math.floor(Math.random()*1000)}`,
        date: new Date().toLocaleDateString('th-TH'),
        customerName: '',
        customerAddress: '',
        projectDetail: '',
        items: [],
        remarks: '1.ราคานี้รวมค่าวัสดุอุปกรณ์ไว้หมดแล้ว\n2. เวลาการทำงานประมาณ 60 วัน\n3.การชำระเงินแบ่งเป็น 4 งวด',
        discount: 0
    };
    setSelectedQuotation(newQuote);
    setQuotationMode('create');
  };

  const QuotationTemplate = ({ data }: { data: Quotation }) => {
    const subTotal = data.items.reduce((sum, item) => sum + calculateItem(item).total, 0);
    const vat = 0; // PDF template seems to include VAT or has specific logic, sticking to PDF display logic
    // PDF: Service Cost 255564.91, VAT 7% (empty), Total 255564.91, Discount 5564.91, Total 250000
    // So Subtotal -> Total (before discount) -> Discount -> Final
    
    return (
        <div className="bg-white p-8 max-w-[210mm] mx-auto shadow-lg print:shadow-none print:w-full font-sarabun text-sm leading-tight text-black">
            {/* Header */}
            <div className="flex justify-between items-start mb-6">
                <div className="flex items-start gap-4">
                    {/* Placeholder Logo */}
                    <div className="w-16 h-16 border-2 border-slate-800 flex items-center justify-center font-bold text-2xl">
                        FA
                    </div>
                    <div>
                        <h1 className="text-xl font-bold italic">Firstarthur Co.,Ltd.</h1>
                        <p className="text-xs mt-1">บริษัท เฟิร์สอาร์เธอร์ จำกัด</p>
                        <p className="text-[10px] text-slate-600 w-96">
                            24/1 หมู่ 3 ต.หนองดินแดง อ.เมืองนครปฐม จ.นครปฐม 73000 เลขประจำตัวผู้เสียภาษี : 0745563002393 สาขา: สำนักงานใหญ่ โทร. 034-106-940 095-558-1926
                        </p>
                        <p className="text-[10px] text-slate-600 w-96 mt-1">
                             Headoffice : 24/1 Village No. 3, Nong Din Daeng Subdistrict, Mueang Nakhon Pathom District, Nakhon Pathom Province 73000 Tax identification number : 0745563002393 Tel. 034-106-940,095-558-1926
                        </p>
                    </div>
                </div>
                <div className="border border-black px-6 py-3">
                    <h2 className="text-xl font-bold uppercase tracking-wider">Quotation</h2>
                </div>
            </div>

            {/* Customer Info */}
            <div className="border-t-2 border-b-2 border-black py-2 mb-4 grid grid-cols-2 gap-x-8 gap-y-1">
                <div className="grid grid-cols-[120px_1fr]">
                    <span className="font-bold">ชื่อลูกค้า :</span>
                    <span>{data.customerName} <span className="float-right font-bold">Customer Name :</span></span>
                </div>
                <div className="grid grid-cols-[160px_1fr]">
                    <span className="font-bold text-right pr-2">เลขที่เอกสาร (Document No.)</span>
                    <span>{data.documentNo}</span>
                </div>

                <div className="grid grid-cols-[120px_1fr]">
                    <span className="font-bold">ที่อยู่ :</span>
                    <span>{data.customerAddress}</span>
                </div>
                <div className="grid grid-cols-[160px_1fr]">
                    <span className="font-bold text-right pr-2">วันที่ออกใบเสนอราคา (Date)</span>
                    <span>{data.date}</span>
                </div>

                <div className="grid grid-cols-[120px_1fr]">
                    <span className="font-bold">Address :</span>
                    <span></span>
                </div>
                <div className="col-span-1"></div>

                <div className="grid grid-cols-[120px_1fr]">
                    <span className="font-bold">รายละเอียดโครงการ :</span>
                    <span>{data.projectDetail}</span>
                </div>
                <div className="grid grid-cols-[160px_1fr]">
                    <span className="font-bold text-right pr-2">เบอร์โทร</span>
                    <span>{data.customerTel}</span>
                </div>
                
                 <div className="grid grid-cols-[200px_1fr] col-span-2">
                    <span className="font-bold">เลขบัตรประชาชน(National ID card number) -</span>
                    <span>พาสปอร์ต(passport number)</span>
                </div>
                <div className="grid grid-cols-[250px_1fr] col-span-2">
                    <span className="font-bold">เลขประจำตัวผู้เสียภาษี(taxpayer identification number) -</span>
                    <span>รหัสใบงานตรวจประเมิน</span>
                </div>
            </div>

            {/* Table */}
            <table className="w-full border-collapse border border-black text-[11px]">
                <thead>
                    <tr className="text-center font-bold bg-white">
                        <th className="border border-black p-1 w-10 row-span-2">ลำดับ<br/>(NO)</th>
                        <th className="border border-black p-1 row-span-2">รายการ (Description)</th>
                        <th className="border border-black p-1 w-10 row-span-2">จำนวน<br/>QTY</th>
                        <th className="border border-black p-1 w-10 row-span-2">กว้าง<br/>Width</th>
                        <th className="border border-black p-1 w-10 row-span-2">ยาว<br/>length</th>
                        <th className="border border-black p-1 w-12 row-span-2">ขนาด<br/>sqm</th>
                        <th className="border border-black p-1 col-span-2">ค่าวัสดุ (Material cost)</th>
                        <th className="border border-black p-1 col-span-2">ค่าแรงงาน (Labor cost)</th>
                        <th className="border border-black p-1 w-24 row-span-2">ราคารวม<br/>(Amount)</th>
                    </tr>
                    <tr className="text-center font-bold">
                        <th className="border border-black p-1">หน่วย<br/>cost/unit</th>
                        <th className="border border-black p-1">ราคาวัสดุรวม<br/>(total)</th>
                        <th className="border border-black p-1">หน่วย<br/>cost/unit</th>
                        <th className="border border-black p-1">ค่าแรงรวม<br/>(total)</th>
                    </tr>
                </thead>
                <tbody>
                    {data.items.map((item, index) => {
                         const cal = calculateItem(item);
                         return (
                            <tr key={item.id} className="align-top">
                                <td className="border-l border-r border-black px-1 py-1 text-center bg-blue-50/10">{item.no}</td>
                                <td className="border-l border-r border-black px-2 py-1">
                                    <span className={item.isHeader ? 'font-bold' : ''}>{item.description}</span>
                                </td>
                                <td className="border-l border-r border-black px-1 py-1 text-center">{!item.isHeader && item.quantity}</td>
                                <td className="border-l border-r border-black px-1 py-1 text-center">{!item.isHeader && item.width > 0 && item.width}</td>
                                <td className="border-l border-r border-black px-1 py-1 text-center">{!item.isHeader && item.length > 0 && item.length}</td>
                                <td className="border-l border-r border-black px-1 py-1 text-center text-slate-600">
                                    {!item.isHeader && item.width > 0 && cal.size.toFixed(4)}
                                </td>
                                <td className="border-l border-r border-black px-1 py-1 text-right">{!item.isHeader && item.materialCost > 0 && fmt(item.materialCost)}</td>
                                <td className="border-l border-r border-black px-1 py-1 text-right">{!item.isHeader && item.materialCost > 0 && fmt(cal.matTotal)}</td>
                                <td className="border-l border-r border-black px-1 py-1 text-right">{!item.isHeader && item.laborCost > 0 && fmt(item.laborCost)}</td>
                                <td className="border-l border-r border-black px-1 py-1 text-right">{!item.isHeader && item.laborCost > 0 && fmt(cal.laborTotal)}</td>
                                <td className="border-l border-r border-black px-1 py-1 text-right font-medium">
                                    {!item.isHeader && fmt(cal.total)}
                                </td>
                            </tr>
                         );
                    })}
                     {/* Empty rows filler */}
                     {Array.from({ length: Math.max(0, 15 - data.items.length) }).map((_, i) => (
                        <tr key={`empty-${i}`} className="h-6">
                             <td className="border-l border-r border-black"></td>
                             <td className="border-l border-r border-black"></td>
                             <td className="border-l border-r border-black"></td>
                             <td className="border-l border-r border-black"></td>
                             <td className="border-l border-r border-black"></td>
                             <td className="border-l border-r border-black"></td>
                             <td className="border-l border-r border-black"></td>
                             <td className="border-l border-r border-black"></td>
                             <td className="border-l border-r border-black"></td>
                             <td className="border-l border-r border-black"></td>
                             <td className="border-l border-r border-black"></td>
                        </tr>
                     ))}
                     <tr className="border-t border-black">
                         <td colSpan={11}></td>
                     </tr>
                </tbody>
            </table>

            {/* Footer */}
            <div className="flex border-l border-b border-r border-black">
                <div className="flex-1 p-2 border-r border-black relative">
                    <p className="font-bold text-red-600 mb-1">Remarks :</p>
                    <pre className="font-sarabun whitespace-pre-wrap text-xs">{data.remarks}</pre>
                </div>
                <div className="w-[300px]">
                    <div className="flex justify-between border-b border-black p-1 px-2">
                        <span className="font-bold">ราคาค่าบริการ</span>
                        <span>{fmt(subTotal)}</span>
                    </div>
                    <div className="flex justify-between border-b border-black p-1 px-2">
                        <span className="">vat 7%</span>
                        <span></span>
                    </div>
                    <div className="flex justify-between border-b border-black p-1 px-2">
                        <span className="font-bold">ราคารวมvat</span>
                        <span>{fmt(subTotal)}</span>
                    </div>
                     <div className="flex justify-between border-b border-black p-1 px-2">
                        <span className="font-bold">ส่วนลด discount</span>
                        <span>{fmt(data.discount)}</span>
                    </div>
                    <div className="flex justify-between p-1 px-2 bg-slate-200">
                        <span className="font-bold">total</span>
                        <span className="font-bold">{fmt(subTotal - data.discount)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
  };

  return (
    <div className="space-y-6">
      {quotationMode === 'list' && (
          <>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                <h2 className="text-2xl font-bold text-slate-800">บัญชีและการเงิน</h2>
                <p className="text-slate-500 text-sm">จัดการใบเสนอราคา ใบเสร็จ และรายรับรายจ่าย</p>
                </div>
                <div className="flex gap-2">
                    <button className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                        <Download className="w-4 h-4" /> Export Report
                    </button>
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                        <Plus className="w-4 h-4" /> บันทึกรายการใหม่
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="border-b border-slate-200 flex">
                    <button 
                        onClick={() => setActiveTab('income')}
                        className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'income' ? 'border-green-500 text-green-700 bg-green-50' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        รายรับ / ใบเสร็จรับเงิน
                    </button>
                    <button 
                        onClick={() => setActiveTab('expense')}
                        className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'expense' ? 'border-red-500 text-red-700 bg-red-50' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        รายจ่าย / ต้นทุน
                    </button>
                    <button 
                        onClick={() => setActiveTab('quotes')}
                        className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'quotes' ? 'border-blue-500 text-blue-700 bg-blue-50' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        ใบเสนอราคา (Quotations)
                    </button>
                </div>

                <div className="p-6">
                    {activeTab === 'quotes' ? (
                        quotations.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 text-slate-600 text-sm border-b border-slate-200">
                                            <th className="p-3 font-medium">Doc No.</th>
                                            <th className="p-3 font-medium">วันที่</th>
                                            <th className="p-3 font-medium">ลูกค้า</th>
                                            <th className="p-3 font-medium">โครงการ</th>
                                            <th className="p-3 font-medium text-right">ยอดรวม</th>
                                            <th className="p-3 font-medium text-center">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm">
                                        {quotations.map(quote => (
                                            <tr key={quote.id} className="border-b border-slate-100 hover:bg-slate-50">
                                                <td className="p-3 font-medium text-slate-700">{quote.documentNo}</td>
                                                <td className="p-3 text-slate-500">{quote.date}</td>
                                                <td className="p-3 text-slate-700">{quote.customerName}</td>
                                                <td className="p-3 text-slate-500">{quote.projectDetail}</td>
                                                <td className="p-3 text-right font-bold text-blue-600">
                                                    {fmt(quote.items.reduce((sum, i) => sum + calculateItem(i).total, 0) - quote.discount)}
                                                </td>
                                                <td className="p-3 text-center">
                                                    <div className="flex justify-center gap-2">
                                                        <button 
                                                            onClick={() => { setSelectedQuotation(quote); setQuotationMode('view'); }}
                                                            className="text-slate-400 hover:text-blue-600 p-1"
                                                        >
                                                            <Printer className="w-4 h-4" />
                                                        </button>
                                                        <button className="text-slate-400 hover:text-red-600 p-1">
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                <button 
                                    onClick={handleCreateQuotation}
                                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm flex items-center gap-2 hover:bg-blue-700"
                                >
                                    <Plus className="w-4 h-4" /> สร้างใบเสนอราคาใหม่
                                </button>
                            </div>
                        ) : (
                            <div className="text-center py-12 bg-slate-50 rounded-lg border border-dashed border-slate-300">
                                <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                                <h3 className="text-slate-600 font-medium">ยังไม่มีใบเสนอราคา</h3>
                                <p className="text-slate-400 text-sm mb-4">สร้างใบเสนอราคาใหม่สำหรับโครงการใหม่</p>
                                <button 
                                    onClick={handleCreateQuotation}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                                >
                                    สร้างใบเสนอราคา
                                </button>
                            </div>
                        )
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 text-slate-600 text-sm border-b border-slate-200">
                                        <th className="p-3 font-medium">วันที่</th>
                                        <th className="p-3 font-medium">เอกสารอ้างอิง</th>
                                        <th className="p-3 font-medium">รายการ</th>
                                        <th className="p-3 font-medium">โครงการ</th>
                                        <th className="p-3 font-medium text-right">จำนวนเงิน</th>
                                        <th className="p-3 font-medium text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm">
                                    {filteredRecords.map(record => (
                                        <tr key={record.id} className="border-b border-slate-100 hover:bg-slate-50">
                                            <td className="p-3 text-slate-500">{record.date}</td>
                                            <td className="p-3 font-medium text-slate-700">{record.referenceDoc}</td>
                                            <td className="p-3 text-slate-700">{record.category}</td>
                                            <td className="p-3 text-slate-500">{getProjectName(record.projectId)}</td>
                                            <td className={`p-3 text-right font-bold ${record.type === 'Income' ? 'text-green-600' : 'text-red-600'}`}>
                                                {record.type === 'Expense' ? '-' : '+'}{record.amount.toLocaleString()}
                                            </td>
                                            <td className="p-3 text-center">
                                                <button className="text-slate-400 hover:text-blue-600">
                                                    <FileText className="w-4 h-4 mx-auto" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
          </>
      )}

      {(quotationMode === 'view' && selectedQuotation) && (
          <div className="space-y-4">
              <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100 print:hidden">
                  <div className="flex items-center gap-4">
                      <button onClick={() => setQuotationMode('list')} className="text-slate-500 hover:text-slate-800">
                          <ArrowLeft className="w-6 h-6" />
                      </button>
                      <div>
                        <h2 className="text-xl font-bold text-slate-800">Quotation: {selectedQuotation.documentNo}</h2>
                        <p className="text-sm text-slate-500">Preview Mode</p>
                      </div>
                  </div>
                  <div className="flex gap-2">
                       <button onClick={() => setQuotationMode('create')} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 flex items-center gap-2">
                          <Edit className="w-4 h-4" /> แก้ไข
                      </button>
                      <button onClick={handlePrint} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                          <Printer className="w-4 h-4" /> พิมพ์เอกสาร
                      </button>
                  </div>
              </div>
              
              <div className="print:m-0">
                 <QuotationTemplate data={selectedQuotation} />
              </div>
          </div>
      )}
      
      {(quotationMode === 'create' && selectedQuotation) && (
          <div className="space-y-4">
               <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                  <div className="flex items-center gap-4">
                      <button onClick={() => setQuotationMode('list')} className="text-slate-500 hover:text-slate-800">
                          <ArrowLeft className="w-6 h-6" />
                      </button>
                      <h2 className="text-xl font-bold text-slate-800">สร้าง/แก้ไข ใบเสนอราคา</h2>
                  </div>
                   <button 
                        onClick={() => {
                             // Save logic here (mock)
                             if (!quotations.find(q => q.id === selectedQuotation.id)) {
                                 setQuotations([...quotations, selectedQuotation]);
                             }
                             setQuotationMode('view'); 
                        }} 
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" /> บันทึกและดูตัวอย่าง
                  </button>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-4">
                          <h3 className="font-bold border-b pb-2">ข้อมูลลูกค้า</h3>
                           <div className="grid grid-cols-2 gap-4">
                              <input type="text" placeholder="ชื่อลูกค้า" className="border p-2 rounded" value={selectedQuotation.customerName} onChange={e => setSelectedQuotation({...selectedQuotation, customerName: e.target.value})} />
                              <input type="text" placeholder="เบอร์โทร" className="border p-2 rounded" value={selectedQuotation.customerTel || ''} onChange={e => setSelectedQuotation({...selectedQuotation, customerTel: e.target.value})} />
                           </div>
                           <textarea placeholder="ที่อยู่" className="border p-2 rounded w-full" rows={2} value={selectedQuotation.customerAddress} onChange={e => setSelectedQuotation({...selectedQuotation, customerAddress: e.target.value})} />
                      </div>
                      <div className="space-y-4">
                          <h3 className="font-bold border-b pb-2">ข้อมูลเอกสาร</h3>
                           <div className="grid grid-cols-2 gap-4">
                              <input type="text" placeholder="เลขที่เอกสาร" className="border p-2 rounded" value={selectedQuotation.documentNo} onChange={e => setSelectedQuotation({...selectedQuotation, documentNo: e.target.value})} />
                              <input type="text" placeholder="วันที่" className="border p-2 rounded" value={selectedQuotation.date} onChange={e => setSelectedQuotation({...selectedQuotation, date: e.target.value})} />
                           </div>
                           <input type="text" placeholder="รายละเอียดโครงการ" className="border p-2 rounded w-full" value={selectedQuotation.projectDetail} onChange={e => setSelectedQuotation({...selectedQuotation, projectDetail: e.target.value})} />
                      </div>
                  </div>

                  <div>
                      <h3 className="font-bold border-b pb-2 mb-4">รายการสินค้า/บริการ</h3>
                      <div className="space-y-2">
                           {selectedQuotation.items.map((item, idx) => (
                               <div key={idx} className="flex gap-2 items-start bg-slate-50 p-2 rounded border">
                                    <input type="text" placeholder="No." className="border p-1 rounded w-12 text-center" value={item.no} onChange={e => {
                                        const newItems = [...selectedQuotation.items];
                                        newItems[idx].no = e.target.value;
                                        setSelectedQuotation({...selectedQuotation, items: newItems});
                                    }} />
                                    <div className="flex-1 space-y-1">
                                         <div className="flex gap-2">
                                            <input type="text" placeholder="รายการ" className={`border p-1 rounded flex-1 ${item.isHeader ? 'font-bold' : ''}`} value={item.description} onChange={e => {
                                                const newItems = [...selectedQuotation.items];
                                                newItems[idx].description = e.target.value;
                                                setSelectedQuotation({...selectedQuotation, items: newItems});
                                            }} />
                                            <label className="flex items-center gap-1 text-xs">
                                                <input type="checkbox" checked={item.isHeader} onChange={e => {
                                                     const newItems = [...selectedQuotation.items];
                                                     newItems[idx].isHeader = e.target.checked;
                                                     setSelectedQuotation({...selectedQuotation, items: newItems});
                                                }} /> Header
                                            </label>
                                         </div>
                                         {!item.isHeader && (
                                            <div className="flex gap-2 text-sm">
                                                <input type="number" placeholder="Qty" className="border p-1 rounded w-16" value={item.quantity} onChange={e => {
                                                    const newItems = [...selectedQuotation.items];
                                                    newItems[idx].quantity = Number(e.target.value);
                                                    setSelectedQuotation({...selectedQuotation, items: newItems});
                                                }} />
                                                <input type="number" placeholder="W" className="border p-1 rounded w-16" value={item.width} onChange={e => {
                                                    const newItems = [...selectedQuotation.items];
                                                    newItems[idx].width = Number(e.target.value);
                                                    setSelectedQuotation({...selectedQuotation, items: newItems});
                                                }} />
                                                <input type="number" placeholder="L" className="border p-1 rounded w-16" value={item.length} onChange={e => {
                                                    const newItems = [...selectedQuotation.items];
                                                    newItems[idx].length = Number(e.target.value);
                                                    setSelectedQuotation({...selectedQuotation, items: newItems});
                                                }} />
                                                 <input type="number" placeholder="Mat Cost" className="border p-1 rounded w-24" value={item.materialCost} onChange={e => {
                                                    const newItems = [...selectedQuotation.items];
                                                    newItems[idx].materialCost = Number(e.target.value);
                                                    setSelectedQuotation({...selectedQuotation, items: newItems});
                                                }} />
                                                 <input type="number" placeholder="Lab Cost" className="border p-1 rounded w-24" value={item.laborCost} onChange={e => {
                                                    const newItems = [...selectedQuotation.items];
                                                    newItems[idx].laborCost = Number(e.target.value);
                                                    setSelectedQuotation({...selectedQuotation, items: newItems});
                                                }} />
                                            </div>
                                         )}
                                    </div>
                                    <button onClick={() => {
                                         const newItems = selectedQuotation.items.filter((_, i) => i !== idx);
                                         setSelectedQuotation({...selectedQuotation, items: newItems});
                                    }} className="text-red-500 hover:text-red-700 p-1"><Trash2 className="w-4 h-4" /></button>
                               </div>
                           ))}
                           <button onClick={() => {
                               setSelectedQuotation({
                                   ...selectedQuotation, 
                                   items: [...selectedQuotation.items, {id: `new-${Date.now()}`, no: '', description: '', quantity: 1, width: 0, length: 0, materialCost: 0, laborCost: 0, isHeader: false}]
                               });
                           }} className="w-full py-2 border-2 border-dashed border-slate-300 rounded text-slate-500 hover:bg-slate-50 flex justify-center items-center gap-2">
                               <Plus className="w-4 h-4" /> เพิ่มรายการ
                           </button>
                      </div>
                  </div>

                   <div className="flex gap-6">
                       <div className="flex-1">
                           <h3 className="font-bold border-b pb-2 mb-2">หมายเหตุ</h3>
                           <textarea className="w-full border p-2 rounded h-32 font-sarabun" value={selectedQuotation.remarks} onChange={e => setSelectedQuotation({...selectedQuotation, remarks: e.target.value})} />
                       </div>
                       <div className="w-64 space-y-2">
                           <h3 className="font-bold border-b pb-2 mb-2">สรุปราคา</h3>
                           <div className="flex justify-between items-center">
                               <span>ส่วนลด</span>
                               <input type="number" className="border p-1 rounded w-24 text-right" value={selectedQuotation.discount} onChange={e => setSelectedQuotation({...selectedQuotation, discount: Number(e.target.value)})} />
                           </div>
                       </div>
                   </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default AccountingModule;