
import React, { useState, useEffect, useMemo, useRef, useCallback, useDeferredValue } from 'react';

const REASON_OPTIONS = ["", "شاغر", "لجان", "تخفيف", "بدون راتب", "امومة"];

const PRESET_COLORS = [
  { name: 'شفاف', value: 'transparent' },
  { name: 'أزرق احترافي', value: '#f0f7ff' },
  { name: 'أخضر هادئ', value: '#f0fdf4' },
  { name: 'وردي ناعم', value: '#fff1f2' },
  { name: 'رمادي صخري', value: '#f8fafc' },
];

const calculateWorkDays = (start: string, end: string): string => {
  if (!start || !end || start === "" || end === "") return "0";
  const startDate = new Date(start);
  const endDate = new Date(end);
  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return "0";
  const diffTime = endDate.getTime() - startDate.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  return diffDays > 0 ? String(diffDays) : "0";
};

const calculateTotalWorkDays = (row: any): string => {
  const g1 = parseInt(row["قبل عامين"]) || 0;
  const g2 = parseInt(row["قبل عام"]) || 0;
  const current = parseInt(row["أيام العمل"]) || 0;
  const total = g1 + g2 + current;
  return total > 0 ? String(total) : "0";
};

const DataRow = React.memo(({ 
  row, 
  columns,
  isSelected,
  onSelect,
  onCellChange, 
  onInsertRow,
  onDeleteRow,
  onCopyRow,
  onContextMenu,
  showGrid
}: any) => {
  const [copied, setCopied] = useState(false);
  const [hoveredCell, setHoveredCell] = useState<string | null>(null);

  const isExceededService = useMemo(() => {
    const totalDays = parseInt(row["أيام العمل الكلي"]) || 0;
    return totalDays >= 280;
  }, [row["أيام العمل الكلي"]]);

  const borderClass = showGrid ? 'border-b border-l border-slate-300' : 'border-b border-transparent';

  const handleQuickCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCopyRow(row);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <tr 
      onContextMenu={(e) => onContextMenu(e, row)}
      className={`group transition-colors duration-75 ${isSelected ? 'bg-blue-100/70' : 'hover:bg-blue-50/40'}`}
    >
      <td className={`sticky right-0 z-20 ${borderClass} flex items-center justify-center gap-2 h-10 px-3 min-w-[210px] bg-inherit shadow-[2px_0_5px_rgba(0,0,0,0.05)] select-none`}>
         <input type="checkbox" checked={isSelected} onChange={() => onSelect(row.id)} className="w-4 h-4 rounded border-slate-300 text-blue-600 cursor-pointer" />
         <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
           <button 
              onClick={handleQuickCopy} 
              className={`p-1 rounded transition-all ${copied ? 'bg-emerald-500 text-white' : 'hover:bg-indigo-100 text-indigo-500'}`} 
              title="نسخ الصف"
            >
              {copied ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 pointer-events-none" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 01(1.414 0z" clipRule="evenodd" /></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
              )}
           </button>
           <button 
              onClick={(e) => { e.stopPropagation(); onInsertRow(row.id); }} 
              className="p-1 rounded hover:bg-emerald-100 text-emerald-500" 
              title="إدراج سجل"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            </button>
           <button 
              onClick={(e) => { e.stopPropagation(); onDeleteRow(row.id); }} 
              className="p-1 rounded hover:bg-rose-100 text-rose-600" 
              title="حذف السجل"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
         </div>
         <span className="text-[10px] font-black text-slate-500 min-w-[20px] text-center">{row.id}</span>
      </td>

      {columns.slice(1).map((col: string, idx: number) => {
        const isCalculatedCol = col === "أيام العمل" || col === "أيام العمل الكلي";
        const isTotalDaysCol = col === "أيام العمل الكلي";
        const isMonthCol = col.startsWith("شهر");
        const isMagnifiedCol = col === "الاسم" || col === "رقم الهاتف1" || col === "رقم الهاتف2";

        const getDynamicCellStyle = () => {
          if (!isTotalDaysCol) return { backgroundColor: `var(--col-color-${idx}, transparent)` };
          const val = parseInt(row[col]) || 0;
          if (val === 0 && !row[col]) return { backgroundColor: `var(--col-color-${idx}, transparent)` };
          
          if (val <= 50) return { backgroundColor: '#15803d', color: '#ffffff' }; 
          if (val <= 150) return { backgroundColor: '#facc15', color: '#000000' }; 
          return { backgroundColor: '#fee2e2', color: '#991b1b' }; 
        };

        const cellStyle = getDynamicCellStyle();

        return (
          <td 
            key={col} 
            className={`p-0 ${borderClass} relative h-10 transition-colors cell-dynamic-width-${idx} select-text`} 
            style={{ width: `var(--col-width-${idx})`, ...cellStyle }}
            onMouseEnter={() => isMagnifiedCol && row[col] && setHoveredCell(col)}
            onMouseLeave={() => isMagnifiedCol && setHoveredCell(null)}
          >
            {isMagnifiedCol && hoveredCell === col && row[col] && (
              <div className="absolute bottom-full right-1/2 translate-x-1/2 mb-4 z-[999] pointer-events-none">
                <div className="bg-slate-500 text-white text-3xl font-black px-6 py-3 rounded-2xl shadow-2xl border border-slate-400 whitespace-nowrap animate-zoom-fast relative flex flex-col items-center">
                  {row[col]}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[12px] border-t-slate-500 shadow-sm"></div>
                </div>
              </div>
            )}

            {isTotalDaysCol && isExceededService && (
              <div className="absolute inset-x-0 -bottom-1 z-50 flex justify-center pointer-events-none">
                <span className="bg-rose-600 text-white text-[7px] px-1 py-0.5 rounded-full font-black animate-bounce shadow-sm">تجاوز الخدمة</span>
              </div>
            )}

            {isMonthCol ? (
               <div className="flex items-center justify-center h-full">
                 <input type="checkbox" checked={row[col] === 'true' || row[col] === '1'} onChange={(e) => onCellChange(row.id, col, e.target.checked.toString())} className="w-4 h-4 rounded border-slate-300 text-blue-600 cursor-pointer" />
               </div>
            ) : col === "سبب التكليف" ? (
              <select value={row[col] || ''} onChange={(e) => onCellChange(row.id, col, e.target.value)} className="w-full h-full px-2 bg-transparent outline-none text-center font-bold table-cell-text appearance-none cursor-pointer">
                {REASON_OPTIONS.map(opt => <option key={opt} value={opt}>{opt || "—"}</option>)}
              </select>
            ) : (
              <input 
                type="text" 
                value={row[col] || ''} 
                readOnly={isCalculatedCol} 
                onChange={(e) => onCellChange(row.id, col, e.target.value)} 
                className={`w-full h-full px-2 bg-transparent outline-none text-center font-bold table-cell-text selection:bg-indigo-200 ${isCalculatedCol ? (isTotalDaysCol ? 'inherit' : 'text-indigo-600') : ''}`} 
                style={{ color: cellStyle.color }}
              />
            )}
          </td>
        );
      })}
    </tr>
  );
});

interface DataTableProps {
  specialization: string;
  columns: string[];
  initialRows: any[];
  onRowsChange: (rows: any[]) => void;
  searchQuery?: string;
  columnWidths: Record<string, number>;
  onColumnWidthChange: (newWidths: Record<string, number>) => void;
  columnColors?: Record<string, string>;
  onColumnColorChange?: (newColors: Record<string, string>) => void;
  columnHeaderTextColors?: Record<string, string>;
  onColumnHeaderTextColorChange?: (newColors: Record<string, string>) => void;
  onSelectionChange?: (selectedIds: string[]) => void;
  fontSize?: number;
  onFontSizeChange?: (size: number) => void;
  fontColor?: string;
  onFontColorChange?: (color: string) => void;
  showGrid?: boolean;
}

const DataTable: React.FC<DataTableProps> = ({ 
  columns, initialRows, onRowsChange, searchQuery = '', columnWidths, onColumnWidthChange, columnColors = {}, onColumnColorChange, 
  columnHeaderTextColors = {}, onColumnHeaderTextColorChange, onSelectionChange, fontSize = 11, fontColor = '#1e293b', showGrid = true
}) => {
  const [rows, setRows] = useState(initialRows);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [openColorMenu, setOpenColorMenu] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, row: any } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  
  const deferredSearch = useDeferredValue(searchQuery.toLowerCase().trim());
  const tableRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setRows(initialRows); }, [initialRows]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }, []);

  const handleCellChange = useCallback((rowId: string, colName: string, value: string) => {
    setRows(prev => prev.map(r => {
      if (r.id === rowId) {
        const newRow = { ...r, [colName]: value };
        if (colName === "تاريخ المباشرة" || colName === "تاريخ الانفكاك") {
          newRow["أيام العمل"] = calculateWorkDays(newRow["تاريخ المباشرة"], newRow["تاريخ الانفكاك"]);
        }
        if (["تاريخ المباشرة", "تاريخ الانفكاك", "قبل عام", "قبل عامين", "أيام العمل"].includes(colName)) {
          newRow["أيام العمل الكلي"] = calculateTotalWorkDays(newRow);
        }
        return newRow;
      }
      return r;
    }));
  }, []);

  const handlePaste = useCallback(async (targetRowId?: string) => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text) return;

      const lines = text.split(/\r?\n/).filter(line => line.trim() !== "");
      if (lines.length === 0) return;

      const newParsedData = lines.map(line => line.split('\t'));
      const dataColumns = columns.slice(1); 

      setRows(prev => {
        let updatedRows = [...prev];
        const startIndex = targetRowId 
          ? updatedRows.findIndex(r => r.id === targetRowId) 
          : (selectedRows.size > 0 
              ? updatedRows.findIndex(r => r.id === Array.from(selectedRows)[0]) 
              : -1);

        if (startIndex !== -1) {
          newParsedData.forEach((cells, i) => {
            const rowIndex = startIndex + i;
            if (rowIndex < updatedRows.length) {
              const updatedRow = { ...updatedRows[rowIndex] };
              cells.forEach((cell, cellIdx) => {
                if (cellIdx < dataColumns.length) {
                  const colName = dataColumns[cellIdx];
                  updatedRow[colName] = cell.trim();
                }
              });
              updatedRow["أيام العمل"] = calculateWorkDays(updatedRow["تاريخ المباشرة"], updatedRow["تاريخ الانفكاك"]);
              updatedRow["أيام العمل الكلي"] = calculateTotalWorkDays(updatedRow);
              updatedRows[rowIndex] = updatedRow;
            } else {
              const newRow: any = { id: String(updatedRows.length + 1) };
              dataColumns.forEach((col, idx) => {
                newRow[col] = (cells[idx] || "").trim();
              });
              newRow["أيام العمل"] = calculateWorkDays(newRow["تاريخ المباشرة"], newRow["تاريخ الانفكاك"]);
              newRow["أيام العمل الكلي"] = calculateTotalWorkDays(newRow);
              updatedRows.push(newRow);
            }
          });
        } else {
          newParsedData.forEach((cells) => {
            const newRow: any = { id: String(updatedRows.length + 1) };
            dataColumns.forEach((col, idx) => {
              newRow[col] = (cells[idx] || "").trim();
            });
            newRow["أيام العمل"] = calculateWorkDays(newRow["تاريخ المباشرة"], newRow["تاريخ الانفكاك"]);
            newRow["أيام العمل الكلي"] = calculateTotalWorkDays(newRow);
            updatedRows.push(newRow);
          });
        }
        const finalRows = updatedRows.map((r, i) => ({ ...r, id: String(i + 1) }));
        onRowsChange(finalRows);
        return finalRows;
      });

      showToast(`تم لصق ${lines.length} سجل بنجاح ✅`);
    } catch (err) {
      console.error("Paste Error:", err);
      showToast("عذراً، حدث خطأ أثناء اللصق.");
    }
  }, [columns, selectedRows, showToast, onRowsChange]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
        if (document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
          handlePaste();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlePaste]);

  const handleDeleteRow = useCallback((id: string) => {
    if (window.confirm('⚠️ تنبيه: هل أنت متأكد من حذف هذا السجل نهائياً؟')) {
      setRows(prev => {
        const filtered = prev.filter(r => r.id !== id);
        const updated = filtered.map((row, index) => ({ ...row, id: String(index + 1) }));
        // نحدث الأب فوراً لتجنب التعارض مع الحالة Debounced
        onRowsChange(updated);
        return updated;
      });
    }
  }, [onRowsChange]);

  const handleInsertRow = useCallback((afterId: string) => {
    setRows(prev => {
      const index = prev.findIndex(r => r.id === afterId);
      const newRow = { id: '', ...Object.fromEntries(columns.slice(1).map(col => [col, ''])) };
      const next = [...prev];
      next.splice(index + 1, 0, newRow);
      const updated = next.map((row, index) => ({ ...row, id: String(index + 1) }));
      onRowsChange(updated);
      return updated;
    });
  }, [columns, onRowsChange]);

  const handleCopyRow = useCallback((row: any) => {
    const rowContent = columns.slice(1).map(col => {
      const val = row[col];
      return (val === 'true' ? 'نعم' : val === 'false' ? 'لا' : val) || "";
    }).join("\t");
    
    navigator.clipboard.writeText(rowContent).then(() => {
      showToast("تم نسخ بيانات الصف بنجاح ✅");
    }).catch(err => console.error('Copy Error:', err));
  }, [columns, showToast]);

  const handleCopyValue = (value: string, label: string) => {
    navigator.clipboard.writeText(value).then(() => {
      showToast(`تم نسخ ${label} ✅`);
      setContextMenu(null);
    });
  };

  const handleContextMenu = (e: React.MouseEvent, row: any) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, row });
  };

  useEffect(() => {
    const handleClickOutside = () => setContextMenu(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const handleResizeStart = (e: React.MouseEvent, colName: string) => {
    e.preventDefault();
    const startX = e.pageX;
    const startWidth = columnWidths[colName] || 110;
    const onMouseMove = (moveEvent: MouseEvent) => {
      const delta = moveEvent.pageX - startX;
      onColumnWidthChange({ ...columnWidths, [colName]: Math.max(50, startWidth + delta) });
    };
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  useEffect(() => {
    const timer = setTimeout(() => onRowsChange(rows), 1500); // زيادة وقت الانتظار لتقليل التعارض
    return () => clearTimeout(timer);
  }, [rows, onRowsChange]);

  useEffect(() => {
    if (tableRef.current) {
      columns.slice(1).forEach((col, idx) => {
        tableRef.current?.style.setProperty(`--col-width-${idx}`, `${columnWidths[col] || 110}px`);
        tableRef.current?.style.setProperty(`--col-color-${idx}`, columnColors[col] || 'transparent');
        tableRef.current?.style.setProperty(`--col-header-text-color-${idx}`, columnHeaderTextColors[col] || 'white');
      });
      tableRef.current?.style.setProperty(`--table-font-size`, `${fontSize}px`);
      tableRef.current?.style.setProperty(`--table-font-color`, fontColor);
    }
  }, [columns, columnWidths, columnColors, columnHeaderTextColors, fontSize, fontColor]);

  const filteredRows = useMemo(() => {
    if (!deferredSearch) return rows;
    return rows.filter(r => (r["الاسم"] || "").toLowerCase().includes(deferredSearch) || (r["الرقم الوطني"] || "").includes(deferredSearch));
  }, [rows, deferredSearch]);

  const onSelect = useCallback((id: string) => {
    setSelectedRows(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      onSelectionChange?.(Array.from(next));
      return next;
    });
  }, [onSelectionChange]);

  return (
    <div ref={tableRef} className="flex flex-col h-full bg-slate-100 relative gpu-layer overflow-hidden rounded-xl border border-slate-300">
      <style>{`
        .table-cell-text { font-size: var(--table-font-size); color: var(--table-font-color); }
        .resize-handle { position: absolute; left: 0; top: 0; bottom: 0; width: 6px; cursor: col-resize; z-index: 50; transition: background 0.2s; }
        .resize-handle:hover { background: rgba(99, 102, 241, 0.4); }
        .header-title { white-space: normal; line-height: 1.1; display: flex; flex-direction: column; justify-content: center; min-height: 48px; word-break: break-word; padding: 4px; }
        .select-text { user-select: text !important; -webkit-user-select: text !important; }
        .context-menu { position: fixed; z-index: 1000; background: white; border: 1px solid #e2e8f0; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); border-radius: 12px; padding: 4px; min-width: 180px; animation: menu-pop 0.1s ease-out; }
        @keyframes menu-pop { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .toast-popup { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); background: #1e293b; color: white; padding: 8px 16px; border-radius: 9999px; font-size: 12px; font-weight: 700; z-index: 2000; box-shadow: 0 10px 25px rgba(0,0,0,0.2); animation: slide-up 0.3s ease-out; }
        @keyframes slide-up { from { bottom: 0; opacity: 0; } to { bottom: 24px; opacity: 1; } }
      `}</style>

      {toast && <div className="toast-popup">{toast}</div>}

      {contextMenu && (
        <div className="context-menu" style={{ top: contextMenu.y, left: contextMenu.x }} onClick={(e) => e.stopPropagation()}>
          <div className="text-[9px] font-black uppercase text-slate-400 px-3 py-1 mb-1 tracking-widest border-b border-slate-50">إجراءات الماوس الذكي</div>
          <button onClick={() => { handlePaste(contextMenu.row.id); setContextMenu(null); }} className="w-full text-right px-3 py-2 text-sm font-bold hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors flex items-center justify-between">
            <span>لصق البيانات هنا</span>
            <span className="text-[10px] text-slate-400">Ctrl+V</span>
          </button>
          <button onClick={() => { handleCopyRow(contextMenu.row); setContextMenu(null); }} className="w-full text-right px-3 py-2 text-sm font-bold hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors flex items-center justify-between">
            <span>نسخ الصف كامل</span>
            <span className="text-[10px] text-slate-400">Excel</span>
          </button>
          <button onClick={() => handleCopyValue(contextMenu.row["الاسم"], "اسم المعلم")} className="w-full text-right px-3 py-2 text-sm font-bold hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors">نسخ اسم المعلم</button>
          <button onClick={() => handleCopyValue(contextMenu.row["الرقم الوطني"], "الرقم الوطني")} className="w-full text-right px-3 py-2 text-sm font-bold hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors">نسخ الرقم الوطني</button>
        </div>
      )}

      <div className="overflow-auto flex-1 custom-scrollbar">
        <table className="border-separate border-spacing-0 w-max">
          <thead className="sticky top-0 z-[100] shadow-sm">
            <tr className="bg-slate-900 text-white">
              <th className="sticky right-0 z-[110] bg-slate-900 p-3 w-[210px] text-center border-b border-slate-700">
                 <input type="checkbox" checked={selectedRows.size > 0 && selectedRows.size === rows.length} onChange={() => setSelectedRows(selectedRows.size === rows.length ? new Set() : new Set(rows.map(r => r.id)))} className="w-4 h-4 rounded border-slate-600 accent-indigo-500" />
              </th>
              {columns.slice(1).map((col, idx) => (
                <th key={col} className="font-bold border-b border-l border-slate-700 text-center relative group/header transition-colors" style={{ width: `var(--col-width-${idx})`, backgroundColor: `var(--col-color-${idx}, transparent)`, color: `var(--col-header-text-color-${idx}, white)` }}>
                  <div className="header-title text-[11px] font-black uppercase tracking-tighter">{col}</div>
                  <div className="resize-handle" onMouseDown={(e) => handleResizeStart(e, col)}></div>
                  <button onClick={() => setOpenColorMenu(openColorMenu === col ? null : col)} className="absolute bottom-1 right-1 opacity-0 group-hover/header:opacity-100 p-1 bg-white/10 rounded-md text-[8px] hover:bg-white/20 transition-all pointer-events-auto">⚙️</button>
                  {openColorMenu === col && (
                    <div className="absolute top-full mt-1 right-0 bg-white border border-slate-200 rounded-xl shadow-2xl p-3 z-[200] min-w-[150px] text-slate-900">
                      <div className="grid grid-cols-5 gap-1 mb-3">
                        {PRESET_COLORS.map(c => (
                          <button key={c.value} onClick={() => { onColumnColorChange?.({ ...columnColors, [col]: c.value }); setOpenColorMenu(null); }} className="w-6 h-6 rounded-md border border-slate-200" style={{ backgroundColor: c.value }} title={c.name} />
                        ))}
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => { onColumnHeaderTextColorChange?.({ ...columnHeaderTextColors, [col]: '#1e293b' }); setOpenColorMenu(null); }} className="flex-1 py-1 text-[8px] font-black bg-slate-900 text-white rounded">أسود</button>
                        <button onClick={() => { onColumnHeaderTextColorChange?.({ ...columnHeaderTextColors, [col]: '#ffffff' }); setOpenColorMenu(null); }} className="flex-1 py-1 text-[8px] font-black bg-slate-100 text-slate-900 border rounded">أبيض</button>
                      </div>
                    </div>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white">
            {filteredRows.map(row => (
              <DataRow 
                key={row.id} row={row} columns={columns} isSelected={selectedRows.has(row.id)} onSelect={onSelect} onCellChange={handleCellChange} onInsertRow={handleInsertRow} onDeleteRow={handleDeleteRow} onCopyRow={handleCopyRow} onContextMenu={handleContextMenu} showGrid={showGrid} 
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;
