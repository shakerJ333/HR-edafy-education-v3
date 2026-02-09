
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import DataTable from './DataTable';
import * as XLSX from 'xlsx';

const SCHOOLS = [ "اريحا وأبو ترابة المختلطة", "اريحا وأبو ترابة للبنين", "العالية الأساسية المختلطة", "مغير الأساسية المختلطة", "مغير الثانوية للبنات", "مغير الثانوية للبنين", "مغير الأساسية للبنين", "مسعر الأساسية المختلطة", "عمر بن الخطاب الثانوية", "الجدعا الأساسية للبنين", "الجدعا الثانوية للبنات", "الجدعا الأساسية المختلطة", "ام سلمة الأساسية المختلطة", "المنصورة الأساسية المختلطة", "شيحان الأساسية المختلطة", "عبدالله بن توفيق للبنين", "القصرالأساسية الثانية", "عبد الوهاب المجالي الثانوية", "القصر الثانوية للبنات", "القصر الأساسية الاولى", "صفية بنت عبد المطلب الأساسية المختلطة", "الخنساء الأساسية المختلطة", "حي مشهور الأساسية المختلطة", "حي مشهور الأساسية للبنين", "المستقبل المهنية الشاملة", "داوود الثانوية للبنين", "الياروت الأساسية المختلطة", "الياروت الثانوية للبنات", "دمنة الأساسية المختلطة", "دمنة الثانوية للبنين", "خديجة بنت خويلد المختلطة", "عثمان بن عفان الأساسية للبنين", "الربة الأساسية للبنين", "الربة الثانوية للبنين", "الأمير زيد بن الحسين المهنية", "الربة الثانوية للبنات", "الربة الأساسية المختلطة الأولى", "الربة الأساسية المختلطة الثانية", "الربة الغربية الثانوية للبنات", "ذات النطاقين الأساسية المختلطة", "الروضة الأساسية المختلطة", "الروضة الأساسية للبنين", "عائشة بنت ابي بكر المختلطة", "حمود الثانوية للبنين", "حمود الأساسية المختلطة", "السماكية الأساسية للبنين", "مصعب بن عمير الأساسية للبنين", "السماكية الثانوية للبنات", "الرشايدة الأساسية المختلطة", "فقوع الأساسية للبنين", "فقوع الأساسية المختلطة", "خالد بن الوليد الثانوية", "ام سدرة الأساسية المختلطة", "ام هلال الأساسية المختلطة", "أسماء بنت ابي بكر المختلطة", "فقوع الثانوية للبنات", "آمنة بنت وهب المختلطة", "الزهراء الثانوية للبنين", "الزهراء الثانوية للبنات", "امرع الأساسية المختلطة", "امرع الثانوية للبنات", "امرع الثانوية للبنين", "شحتور الأساسية المختلطة", "صرفا الأساسية المختلطة", "صرفا الثانوية للبنات", "صرفا لثانوية للبنين", "صرفا الأساسية للبنين", "رفيدة الاسلمية المختلطة", "النويعم الأساسية المختلطة", "فاطمة الزهراء المختلطة", "رابعة العدوية المختلطة" ];
const INITIAL_FINANCIAL_COLUMNS = [ "الرقم", "الاسم", "الرقم الوطني", "اللواء", "التخصص", "المدرسة", "سبب التكليف", "تاريخ المباشرة", "تاريخ الانفكاك", "شهر 9", "شهر 10", "شهر 11", "شهر 12", "شهر 1" ];
const STORAGE_KEY = 'bawabat_financial_claims_v1_store';
const COLUMNS_STORAGE_KEY = 'bawabat_financial_columns_v1';
const COLORS_STORAGE_KEY = 'bawabat_financial_colors_v1';
const FONT_SETTINGS_KEY = 'bawabat_financial_font_settings';

// الألوان الافتراضية الاحترافية لواجهة المطالبات
const DEFAULT_FINANCIAL_COLORS: Record<string, string> = {
  "الرقم": "#f8fafc",
  "الاسم": "#f0f7ff",
  "المدرسة": "#f8fafc",
  "تاريخ المباشرة": "#fff1f2",
  "تاريخ الانفكاك": "#fff1f2",
  "شهر 9": "#f5f3ff",
  "شهر 10": "#f5f3ff",
  "شهر 11": "#f5f3ff",
  "شهر 12": "#f5f3ff",
  "شهر 1": "#f5f3ff",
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

const createInitialRows = (count: number, columns: string[]) => Array.from({ length: count }, (_, i) => ({ id: String(i + 1), ...Object.fromEntries(columns.slice(1).map(col => [col, ''])) }));

interface FinancialClaimsViewProps {
  initialSchool?: string;
  initialSearch?: string;
  columnWidths: Record<string, number>;
  onColumnWidthChange: (newWidths: Record<string, number>) => void;
  onBack: () => void;
  showGrid?: boolean;
  // Fix: Added darkMode to FinancialClaimsViewProps to resolve TypeScript error in App.tsx
  darkMode?: boolean;
}

const FinancialClaimsView: React.FC<FinancialClaimsViewProps> = ({ initialSchool, initialSearch, columnWidths, onColumnWidthChange, onBack, showGrid = true, darkMode }) => {
  const [selectedSchool, setSelectedSchool] = useState<string>(initialSchool || SCHOOLS[0]);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch || '');
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(new Date());
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // إعدادات الخط للمطالبات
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
    const savedCols = localStorage.getItem(COLUMNS_STORAGE_KEY);
    return savedCols ? JSON.parse(savedCols) : INITIAL_FINANCIAL_COLUMNS;
  });
  
  const [columnColors, setColumnColors] = useState<Record<string, string>>(() => {
    const savedColors = localStorage.getItem(COLORS_STORAGE_KEY);
    const parsed = savedColors ? JSON.parse(savedColors) : {};
    return { ...DEFAULT_FINANCIAL_COLORS, ...parsed };
  });

  useEffect(() => {
    localStorage.setItem(COLORS_STORAGE_KEY, JSON.stringify(columnColors));
  }, [columnColors]);

  const dataRef = useRef<Record<string, any[]>>({});
  const [dataStore, setDataStore] = useState<Record<string, any[]>>(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    const initial = savedData ? JSON.parse(savedData) : {};
    dataRef.current = initial;
    return initial;
  });

  const saveTimeoutRef = useRef<any>(null);

  const performSave = useCallback(() => {
    setIsSaving(true);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataRef.current));
    setLastSaved(new Date());
    setTimeout(() => setIsSaving(false), 500);
  }, []);

  useEffect(() => {
    const interval = setInterval(performSave, 30000);
    return () => clearInterval(interval);
  }, [performSave]);

  const handleDataChange = useCallback((newRows: any[]) => {
    setDataStore(prev => {
      const next = { ...prev, [selectedSchool]: newRows };
      dataRef.current = next;
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(performSave, 1000);
      return next;
    });
  }, [selectedSchool, performSave]);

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
              } else if (col.startsWith("شهر")) {
                const valStr = String(row[col]).toLowerCase();
                mappedRow[col] = (['1', 'true', 'نعم', 'صح', 'checked'].includes(valStr)) ? 'true' : 'false';
              } else {
                mappedRow[col] = String(row[col]);
              }
            } else {
              mappedRow[col] = "";
            }
          });

          return mappedRow;
        });

        handleDataChange(newRows);
        alert(`تم استيراد ${newRows.length} سجل مالي بنجاح!`);
      } catch (err) {
        console.error("Excel Import Error:", err);
        alert("خطأ في قراءة ملف المطالبات.");
      }
    };
    reader.readAsBinaryString(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const currentRows = useMemo(() => dataStore[selectedSchool] || createInitialRows(50, columns), [dataStore, selectedSchool, columns]);

  const incompleteEntries = useMemo(() => {
    const activeRows = currentRows.filter(row => row["الاسم"] && row["الاسم"].trim() !== "");
    return activeRows.filter(row => {
      const monthCols = columns.filter(c => c.startsWith("شهر"));
      const hasAnyCheck = monthCols.some(col => row[col] === 'true' || row[col] === '1');
      return !hasAnyCheck;
    });
  }, [currentRows, columns]);

  const schoolAlerts = useMemo(() => {
    const alerts: Record<string, boolean> = {};
    Object.keys(dataStore).forEach(school => {
      const rows = dataStore[school];
      if (rows && Array.isArray(rows)) {
        const activeRows = rows.filter(row => row["الاسم"] && row["الاسم"].trim() !== "");
        const hasIncomplete = activeRows.some(row => {
          const monthCols = columns.filter(c => c.startsWith("شهر"));
          return !monthCols.some(col => row[col] === 'true' || row[col] === '1');
        });
        if (hasIncomplete) alerts[school] = true;
      }
    });
    return alerts;
  }, [dataStore, columns]);

  return (
    <div className={`flex h-[calc(100vh-80px)] overflow-hidden ${darkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
      <input type="file" ref={fileInputRef} onChange={handleImportExcel} accept=".xlsx, .xls, .csv" className="hidden" />
      
      {/* Sidebar with dark mode support */}
      <aside className={`w-64 border-l flex flex-col shadow-xl z-20 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="p-6 border-b border-slate-100 bg-gradient-to-br from-violet-600 to-purple-800 text-white">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={onBack} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg></button>
            <h2 className="font-black text-lg">المطالبات</h2>
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <div className={`w-1.5 h-1.5 rounded-full ${isSaving ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400 shadow-sm'}`}></div>
              <span className="text-[9px] font-black uppercase tracking-widest text-white/60">{isSaving ? 'جاري التأمين...' : `محفوظ: ${lastSaved?.toLocaleTimeString()}`}</span>
            </div>
            <button onClick={() => fileInputRef.current?.click()} className="w-full flex items-center justify-center gap-2 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-[10px] font-black uppercase transition-all">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
              استيراد مطالبات المدرسة
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
          {SCHOOLS.map((school) => (
            <button key={school} onClick={() => setSelectedSchool(school)} className={`w-full text-right px-4 py-3 rounded-xl text-[11px] font-bold transition-all flex items-center justify-between group ${selectedSchool === school ? (darkMode ? 'bg-violet-900/30 text-violet-400' : 'bg-violet-50 text-violet-700 shadow-sm') : (darkMode ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-50')}`}>
              <span className="truncate ml-2">{school}</span>
              {schoolAlerts[school] && <span className="w-2 h-2 bg-rose-500 rounded-full shadow-sm shadow-rose-200 group-hover:animate-pulse shrink-0"></span>}
            </button>
          ))}
        </div>
      </aside>
      
      <main className="flex-1 flex flex-col overflow-hidden relative p-4 space-y-4">
        {incompleteEntries.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between animate-in slide-in-from-top-4 duration-500 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-amber-200 animate-pulse">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              </div>
              <div>
                <h3 className="text-sm font-black text-amber-900">تنبيه: سجلات غير مكتملة</h3>
                <p className="text-[11px] font-bold text-amber-700/80 mt-0.5">يوجد {incompleteEntries.length} معلمين لم يتم رصد أي مطالبات شهرية لهم في هذه المدرسة.</p>
              </div>
            </div>
            <div className="flex gap-2">
              <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider">مراجعة البيانات مطلوبة</span>
            </div>
          </div>
        )}

        <div className={`flex-1 rounded-[2rem] shadow-2xl border overflow-hidden ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <DataTable specialization={selectedSchool} columns={columns} initialRows={currentRows} onRowsChange={handleDataChange} searchQuery={searchQuery} columnWidths={columnWidths} onColumnWidthChange={onColumnWidthChange} columnColors={columnColors} onColumnColorChange={setColumnColors} fontSize={fontSize} onFontSizeChange={handleFontSizeChange} fontColor={fontColor} onFontColorChange={handleFontColorChange} showGrid={showGrid} />
        </div>
      </main>
    </div>
  );
};

export default FinancialClaimsView;
