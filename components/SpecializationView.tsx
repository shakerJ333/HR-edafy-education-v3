
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import DataTable from './DataTable';
import * as XLSX from 'xlsx';

const SUBJECTS = [
  "اللغة العربية", "اللغة الإنجليزية", "التربية الإسلامية", "الاجتماعيات", 
  "التاريخ", "الجغرافيا", "الرياضيات", "العلوم", "الاحياء", "الكيمياء", 
  "الفيزياء", "علوم الأرض", "الحاسوب", "التربية المهنية", "التربية الرياضية", 
  "التربية الفنية", "معلم صف", "تربية طفل", "الثقافة المالية", "التجميل", "التربية الخاصة"
];

const DEFAULT_COLUMNS = ["الرقم", "الاسم", "الرقم الوطني", "اللواء", "المنطقة", "المؤهل العلمي", "التخصص", "دبلوم تأهيل", "علامة الامتحان", "سنة التخرج", "علامة المؤهل", "الحالة الاجتماعية", "رقم الهاتف1", "رقم الهاتف2", "المدرسة", "سبب التكليف", "تاريخ المباشرة", "تاريخ الانفكاك", "قبل عامين", "قبل عام", "أيام العمل", "أيام العمل الكلي"];
const STORAGE_KEY_PREFIX = 'bawabat_qasr_faqqu_v2_';
const FONT_SETTINGS_KEY = 'bawabat_font_settings_v1';
const SPEC_COLUMNS_KEY = 'bawabat_spec_columns_v1';
const SPEC_COLORS_KEY = 'bawabat_spec_colors_v1';
const SPEC_HEADER_TEXT_COLORS_KEY = 'bawabat_spec_header_text_colors_v1';

const DEFAULT_COLUMN_COLORS: Record<string, string> = {
  "الرقم": "#f8fafc",
  "الاسم": "#f0f7ff",
  "رقم الهاتف1": "#f5f3ff",
  "رقم الهاتف2": "#f5f3ff",
  "تاريخ المباشرة": "#fff1f2",
  "تاريخ الانفكاك": "#fff1f2",
  "أيام العمل": "#f0fdf4",
  "أيام العمل الكلي": "#f0fdf4",
  "المدرسة": "#f8fafc",
  "التخصص": "#f5f3ff"
};

const formatExcelDate = (value: any): string => {
  if (value === undefined || value === null || value === "") return "";
  let date: Date;
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === 'number') {
    date = new Date(Math.round((value - 25569) * 86400 * 1000));
  } else {
    const d = new Date(value);
    if (!isNaN(d.getTime())) {
      date = d;
    } else {
      return String(value);
    }
  }
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const createInitialRows = (count: number, columns: string[]) => 
  Array.from({ length: count }, (_, i) => ({ id: String(i + 1), ...Object.fromEntries(columns.slice(1).map(col => [col, ''])) }));

const calculateWorkDays = (start: string, end: string): string => {
  if (!start || !end || start === "" || end === "") return "0";
  const startDate = new Date(start);
  const endDate = new Date(end);
  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return "0";
  const diffTime = endDate.getTime() - startDate.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  return diffDays > 0 ? String(diffDays) : "0";
};

interface SpecializationViewProps {
  title: string;
  color?: string;
  initialSubject?: string;
  initialSearch?: string;
  columnWidths: Record<string, number>;
  onColumnWidthChange: (newWidths: Record<string, number>) => void;
  onBack: () => void;
  showGrid?: boolean;
  // Fix: Added darkMode to SpecializationViewProps to resolve TypeScript error in App.tsx
  darkMode?: boolean;
}

const SpecializationView: React.FC<SpecializationViewProps> = ({ 
  title, color, initialSubject, initialSearch, columnWidths, onColumnWidthChange, onBack, showGrid = true, darkMode 
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>(initialSubject || SUBJECTS[0]);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch || '');
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(new Date());
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [fontSize, setFontSize] = useState<number>(() => {
    const saved = localStorage.getItem(`${FONT_SETTINGS_KEY}_size`);
    return saved ? parseInt(saved) : 11;
  });
  const [fontColor, setFontColor] = useState<string>(() => {
    const saved = localStorage.getItem(`${FONT_SETTINGS_KEY}_color`);
    return saved ? saved : '#1e293b';
  });

  const handleFontSizeChange = (size: number) => {
    setFontSize(size);
    localStorage.setItem(`${FONT_SETTINGS_KEY}_size`, String(size));
  };

  const handleFontColorChange = (color: string) => {
    setFontColor(color);
    localStorage.setItem(`${FONT_SETTINGS_KEY}_color`, color);
  };

  const [columns] = useState<string[]>(() => {
    const saved = localStorage.getItem(SPEC_COLUMNS_KEY);
    return saved ? JSON.parse(saved) : DEFAULT_COLUMNS;
  });

  const [columnColors, setColumnColors] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem(SPEC_COLORS_KEY);
    const parsed = saved ? JSON.parse(saved) : {};
    return { ...DEFAULT_COLUMN_COLORS, ...parsed };
  });

  const [columnHeaderTextColors, setColumnHeaderTextColors] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem(SPEC_HEADER_TEXT_COLORS_KEY);
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem(SPEC_COLORS_KEY, JSON.stringify(columnColors));
  }, [columnColors]);

  useEffect(() => {
    localStorage.setItem(SPEC_HEADER_TEXT_COLORS_KEY, JSON.stringify(columnHeaderTextColors));
  }, [columnHeaderTextColors]);

  const storageKey = `${STORAGE_KEY_PREFIX}${title}`;
  const saveTimeoutRef = useRef<any>(null);
  const dataRef = useRef<Record<string, any[]>>({});
  
  const [dataStore, setDataStore] = useState<Record<string, any[]>>(() => {
    const savedData = localStorage.getItem(storageKey);
    const initial = savedData ? JSON.parse(savedData) : {};
    dataRef.current = initial;
    return initial;
  });

  const performSave = useCallback(() => {
    setIsSaving(true);
    localStorage.setItem(storageKey, JSON.stringify(dataRef.current));
    setLastSaved(new Date());
    setTimeout(() => setIsSaving(false), 500);
  }, [storageKey]);

  useEffect(() => {
    const interval = setInterval(performSave, 30000);
    return () => clearInterval(interval);
  }, [performSave]);

  const handleDataChange = useCallback((newRows: any[]) => {
    setDataStore(prev => {
      const next = { ...prev, [selectedSubject]: newRows };
      dataRef.current = next;
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(performSave, 1000);
      return next;
    });
  }, [selectedSubject, performSave]);

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary', cellDates: true });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const rawData = XLSX.utils.sheet_to_json(ws);

        if (rawData.length === 0) {
          alert("الملف فارغ!");
          return;
        }

        const newRows = rawData.map((row: any, index: number) => {
          const mappedRow: any = { id: String(index + 1) };
          
          columns.forEach(col => {
            if (col === "الرقم") {
              mappedRow[col] = row[col] || row["#"] || String(index + 1);
            } else if (row[col] !== undefined) {
              if (col.includes("تاريخ")) {
                mappedRow[col] = formatExcelDate(row[col]);
              } else {
                mappedRow[col] = String(row[col]);
              }
            } else {
              mappedRow[col] = "";
            }
          });

          const start = mappedRow["تاريخ المباشرة"];
          const end = mappedRow["تاريخ الانفكاك"];
          mappedRow["أيام العمل"] = (start && end) ? calculateWorkDays(start, end) : "0";
          
          const g1 = parseInt(mappedRow["قبل عامين"]) || 0;
          const g2 = parseInt(mappedRow["قبل عام"]) || 0;
          const current = parseInt(mappedRow["أيام العمل"]) || 0;
          mappedRow["أيام العمل الكلي"] = String(g1 + g2 + current);

          return mappedRow;
        });

        handleDataChange(newRows);
        alert(`تم استيراد ${newRows.length} سجل بنجاح بترقيم متسلسل!`);
      } catch (err) {
        console.error("Excel Import Error:", err);
        alert("حدث خطأ أثناء استيراد الملف. يرجى التأكد من صيغة الملف.");
      }
    };
    reader.readAsBinaryString(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const currentRows = useMemo(() => dataStore[selectedSubject] || createInitialRows(200, columns), [dataStore, selectedSubject, columns]);

  const themeBaseColor = color ? color.split(' ')[0].replace('from-', '') : 'indigo-600';
  const textThemeColor = `text-${themeBaseColor}`;

  return (
    <div className={`flex flex-col h-[calc(100vh-80px)] overflow-hidden ${darkMode ? 'text-slate-100' : 'text-slate-900'}`}>
      <input type="file" ref={fileInputRef} onChange={handleImportExcel} accept=".xlsx, .xls, .csv" className="hidden" />
      
      {/* Container with dark mode styling support */}
      <div className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border-b px-6 py-3 flex flex-col lg:flex-row items-center justify-between shadow-sm z-30 gap-4`}>
        <div className="flex items-center gap-4 w-full lg:w-auto">
          <button onClick={onBack} className={`p-2 rounded-xl text-slate-400 hover:${textThemeColor} transition-colors ${darkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
          <div className="flex flex-col">
            <h2 className={`text-lg font-black leading-tight flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              <span className={`w-2 h-6 rounded-full bg-gradient-to-b ${color || 'from-indigo-500 to-indigo-700'}`}></span>
              {title}
            </h2>
            <div className="flex items-center gap-3">
               <div className="flex items-center gap-1">
                  <div className={`w-1.5 h-1.5 rounded-full ${isSaving ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]'}`}></div>
                  <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{isSaving ? 'جاري المزامنة...' : `آخر حفظ: ${lastSaved?.toLocaleTimeString()}`}</span>
               </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-lg shadow-emerald-200 transition-all active:scale-95 border border-emerald-500">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            <span>استيراد من Excel</span>
          </button>

          <div className="relative flex-1 lg:flex-none lg:w-48">
            <input type="text" placeholder="ابحث..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className={`w-full border text-sm font-bold pr-10 pl-4 py-2 rounded-xl transition-all outline-none ${darkMode ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-500 focus:bg-slate-700' : 'bg-slate-100 border-slate-200 focus:bg-white'}`} />
          </div>
          <div className={`flex items-center rounded-xl p-1 border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
            <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} className={`bg-transparent ${textThemeColor} font-black py-1 px-3 text-xs outline-none cursor-pointer`}>
              {SUBJECTS.map((subject) => ( <option key={subject} value={subject} className={darkMode ? 'bg-slate-800' : ''}>{subject}</option> ))}
            </select>
          </div>
        </div>
      </div>

      <main className={`flex-1 p-3 overflow-hidden flex flex-col ${darkMode ? 'bg-slate-900' : 'bg-slate-50/50'}`}>
        <div className={`flex-1 rounded-3xl shadow-xl border overflow-hidden relative ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <DataTable 
            specialization={selectedSubject} 
            columns={columns} 
            initialRows={currentRows} 
            onRowsChange={handleDataChange} 
            searchQuery={searchQuery} 
            columnWidths={columnWidths} 
            onColumnWidthChange={onColumnWidthChange} 
            columnColors={columnColors} 
            onColumnColorChange={setColumnColors} 
            columnHeaderTextColors={columnHeaderTextColors}
            onColumnHeaderTextColorChange={setColumnHeaderTextColors}
            onSelectionChange={setSelectedRowIds} 
            fontSize={fontSize} 
            onFontSizeChange={handleFontSizeChange} 
            fontColor={fontColor} 
            onFontColorChange={handleFontColorChange} 
            showGrid={showGrid} 
          />
        </div>
      </main>
    </div>
  );
};

export default SpecializationView;
