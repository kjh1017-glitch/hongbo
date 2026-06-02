import React, { useState, useMemo } from "react";
 
const CATEGORIES = ["전체", "현수막/배너", "인쇄물", "판촉물", "디스플레이", "기타"];
 
const INITIAL_ITEMS = [
  { id: 1, name: "롤업배너", category: "현수막/배너", unit: "개", stockIn: 20, stockOut: 5, location: "A-01" },
  { id: 2, name: "X배너", category: "현수막/배너", unit: "개", stockIn: 15, stockOut: 3, location: "A-02" },
  { id: 3, name: "리플렛", category: "인쇄물", unit: "부", stockIn: 500, stockOut: 120, location: "B-01" },
  { id: 4, name: "브로슈어", category: "인쇄물", unit: "부", stockIn: 200, stockOut: 45, location: "B-02" },
  { id: 5, name: "명함", category: "인쇄물", unit: "매", stockIn: 1000, stockOut: 300, location: "B-03" },
  { id: 6, name: "볼펜", category: "판촉물", unit: "개", stockIn: 300, stockOut: 80, location: "C-01" },
  { id: 7, name: "에코백", category: "판촉물", unit: "개", stockIn: 100, stockOut: 22, location: "C-02" },
  { id: 8, name: "포스터 스탠드", category: "디스플레이", unit: "개", stockIn: 10, stockOut: 2, location: "D-01" },
];
 
const INITIAL_LOGS = [];
 
export default function App() {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [tab, setTab] = useState("재고현황");
  const [category, setCategory] = useState("전체");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [deleteMode, setDeleteMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [logForm, setLogForm] = useState({ date: new Date().toISOString().split("T")[0], itemId: "", type: "출고", qty: "", dispenser: "", requester: "", note: "" });
  const [itemForm, setItemForm] = useState({ name: "", category: "판촉물", unit: "개", stockIn: "", location: "" });
  const [nextId, setNextId] = useState(9);
  const [nextLogId, setNextLogId] = useState(5);
 
  const [restockId, setRestockId] = useState(null);
  const [restockQty, setRestockQty] = useState("");
 
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchCat = category === "전체" || item.category === category;
      const matchSearch = item.name.includes(search) || item.location.includes(search);
      return matchCat && matchSearch;
    });
  }, [items, category, search]);
 
  const totalItems = items.length;
  const lowStockItems = items.filter(i => (i.stockIn - i.stockOut) <= 10).length;
  const totalOut = items.reduce((s, i) => s + i.stockOut, 0);
  const totalStock = items.reduce((s, i) => s + (i.stockIn - i.stockOut), 0);
 
  const stockRate = (item) => {
    const remain = item.stockIn - item.stockOut;
    const pct = Math.round((remain / item.stockIn) * 100);
    return { remain, pct };
  };
 
  const handleLogSubmit = () => {
    if (!logForm.itemId || !logForm.qty || !logForm.requester) return alert("필수 항목을 입력해주세요.");
    const qty = parseInt(logForm.qty);
    const itemId = parseInt(logForm.itemId);
    setItems(prev => prev.map(it => {
      if (it.id !== itemId) return it;
      if (logForm.type === "출고") return { ...it, stockOut: it.stockOut + qty };
      else return { ...it, stockIn: it.stockIn + qty };
    }));
    const item = items.find(i => i.id === itemId);
    setLogs(prev => [{ id: nextLogId, date: logForm.date, itemId, itemName: item.name, type: logForm.type, qty, dispenser: logForm.dispenser, requester: logForm.requester, note: logForm.note }, ...prev]);
    setNextLogId(n => n + 1);
    setShowModal(false);
    setLogForm({ date: new Date().toISOString().split("T")[0], itemId: "", type: "출고", qty: "", dispenser: "", requester: "", note: "" });
  };
 
  const handleItemSubmit = () => {
    if (!itemForm.name || !itemForm.stockIn || !itemForm.location) return alert("필수 항목을 입력해주세요.");
    setItems(prev => [...prev, { id: nextId, ...itemForm, stockIn: parseInt(itemForm.stockIn), stockOut: 0 }]);
    setNextId(n => n + 1);
    setItemForm({ name: "", category: "판촉물", unit: "개", stockIn: "", location: "" });
    alert("등록되었습니다!");
  };
 
  const handleRestock = (item) => {
    const qty = parseInt(restockQty);
    if (!qty || qty <= 0) return alert("올바른 수량을 입력해주세요.");
    setItems(prev => prev.map(it => it.id === item.id ? { ...it, stockIn: it.stockIn + qty } : it));
    setLogs(prev => [{ id: nextLogId, date: new Date().toISOString().split("T")[0], itemId: item.id, itemName: item.name, type: "입고", qty, dispenser: "", requester: "재입고", note: "재입고 처리" }, ...prev]);
    setNextLogId(n => n + 1);
    setRestockId(null);
    setRestockQty("");
  };
 
  const toggleDeleteMode = () => {
    setDeleteMode(d => !d);
    setSelectedIds([]);
  };
 
  const toggleSelect = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };
 
  const toggleSelectAll = () => {
    if (selectedIds.length === filteredItems.length) setSelectedIds([]);
    else setSelectedIds(filteredItems.map(i => i.id));
  };
 
  const handleDelete = () => {
    if (selectedIds.length === 0) return alert("삭제할 품목을 선택해주세요.");
    setItems(prev => prev.filter(it => !selectedIds.includes(it.id)));
    setSelectedIds([]);
    setDeleteMode(false);
  };
 
  return (
    <div style={{ fontFamily: "'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif", background: "#f0f4f8", minHeight: "100vh", color: "#1e293b" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #e2e8f0; } ::-webkit-scrollbar-thumb { background: #94a3b8; border-radius: 3px; }
        .tab-btn { background: none; border: none; cursor: pointer; padding: 10px 22px; border-radius: 8px; font-size: 14px; font-weight: 500; transition: all .2s; color: #64748b; font-family: inherit; }
        .tab-btn.active { background: #fff; color: #2563eb; box-shadow: 0 1px 4px rgba(0,0,0,0.1); }
        .tab-btn:hover:not(.active) { background: #e2e8f0; color: #334155; }
        .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; box-shadow: 0 1px 4px rgba(0,0,0,0.05); }
        .stat-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px; box-shadow: 0 1px 4px rgba(0,0,0,0.05); }
        .badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
        .btn-primary { background: #2563eb; color: #fff; border: none; padding: 9px 20px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; transition: background .2s; font-family: inherit; }
        .btn-primary:hover { background: #1d4ed8; }
        .btn-danger { background: #ef4444; color: #fff; border: none; padding: 9px 20px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; transition: background .2s; font-family: inherit; }
        .btn-danger:hover { background: #dc2626; }
        .btn-ghost { background: #f1f5f9; color: #64748b; border: 1px solid #e2e8f0; padding: 9px 16px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 500; transition: all .2s; font-family: inherit; }
        .btn-ghost:hover { background: #e2e8f0; color: #334155; }
        .btn-warn { background: #fff7ed; color: #ea580c; border: 1px solid #fed7aa; padding: 9px 16px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; transition: all .2s; font-family: inherit; }
        .btn-warn:hover { background: #ffedd5; }
        .input { background: #fff; border: 1px solid #cbd5e1; color: #1e293b; padding: 9px 14px; border-radius: 8px; font-size: 13px; width: 100%; outline: none; font-family: inherit; }
        .input:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }
        .select { background: #fff; border: 1px solid #cbd5e1; color: #1e293b; padding: 9px 14px; border-radius: 8px; font-size: 13px; outline: none; cursor: pointer; font-family: inherit; }
        .select:focus { border-color: #2563eb; }
        .progress-bar { height: 6px; background: #e2e8f0; border-radius: 3px; overflow: hidden; }
        .progress-fill { height: 100%; border-radius: 3px; transition: width .4s ease; }
        .row-hover:hover { background: #f8fafc !important; }
        .row-selected { background: #eff6ff !important; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(15,23,42,0.5); display: flex; align-items: center; justify-content: center; z-index: 100; backdrop-filter: blur(4px); }
        .modal { background: #fff; border: 1px solid #e2e8f0; border-radius: 18px; padding: 28px; width: 460px; max-width: 95vw; box-shadow: 0 20px 60px rgba(0,0,0,0.15); }
        .label { font-size: 12px; color: #334155; font-weight: 700; margin-bottom: 6px; }
        .chip { padding: 5px 14px; border-radius: 20px; font-size: 12px; font-weight: 600; cursor: pointer; border: 1px solid transparent; transition: all .15s; }
        .chip.active-chip { background: #eff6ff; color: #2563eb; border-color: #bfdbfe; }
        .chip.inactive-chip { background: #f1f5f9; color: #64748b; border-color: #e2e8f0; }
        .chip:hover { opacity: .85; }
        .tag-in { background: rgba(16,185,129,.1); color: #059669; }
        .tag-out { background: rgba(239,68,68,.1); color: #dc2626; }
        .delete-banner { background: #fff7ed; border: 1px solid #fed7aa; border-radius: 10px; padding: 12px 16px; display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
        .custom-checkbox { width: 18px; height: 18px; border-radius: 4px; border: 2px solid #cbd5e1; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: all .15s; background: #fff; }
        .custom-checkbox.checked { background: #2563eb; border-color: #2563eb; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        .fade-up { animation: fadeUp .3s ease both; }
      `}</style>
 
      {/* Header */}
      <div style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "0 32px", display: "flex", alignItems: "center", gap: 20, height: 64, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, background: "linear-gradient(135deg,#2563eb,#06b6d4)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>📦</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", letterSpacing: "-0.3px" }}>홍보물품 불출대장</div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>창고 재고 관리 시스템</div>
          </div>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ fontSize: 12, color: "#94a3b8" }}>{new Date().toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" })}</div>
      </div>
 
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px" }}>
 
        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 28 }} className="fade-up">
          {[
            { label: "총 품목 수", value: totalItems, unit: "종", icon: "📋", color: "#2563eb", bg: "#eff6ff" },
            { label: "총 출고 수량", value: totalOut.toLocaleString(), unit: "개", icon: "🚚", color: "#d97706", bg: "#fffbeb" },
            { label: "재고 부족 품목", value: lowStockItems, unit: "종", icon: "⚠️", color: "#dc2626", bg: "#fef2f2" },
          ].map((s, i) => (
            <div key={i} className="stat-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600, marginBottom: 8, textTransform: "uppercase", letterSpacing: ".4px" }}>{s.label}</div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: s.color, letterSpacing: "-1px" }}>{s.value}<span style={{ fontSize: 13, fontWeight: 500, marginLeft: 4, color: "#94a3b8" }}>{s.unit}</span></div>
                </div>
                <div style={{ width: 38, height: 38, background: s.bg, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{s.icon}</div>
              </div>
            </div>
          ))}
        </div>
 
        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 24, background: "#e2e8f0", padding: 4, borderRadius: 10, width: "fit-content" }}>
          {["재고현황", "불출/입고 이력", "품목 등록"].map(t => (
            <button key={t} className={`tab-btn ${tab === t ? "active" : ""}`} onClick={() => { setTab(t); setDeleteMode(false); setSelectedIds([]); }}>{t}</button>
          ))}
        </div>
 
        {/* 재고현황 탭 */}
        {tab === "재고현황" && (
          <div className="fade-up">
            {/* 삭제 선택 배너 */}
            {deleteMode && (
              <div className="delete-banner fade-up">
                <span style={{ fontSize: 13, color: "#92400e", fontWeight: 500 }}>
                  🗑️ 삭제할 품목을 체크하세요
                </span>
                <span style={{ fontSize: 13, color: "#ea580c", fontWeight: 700 }}>
                  {selectedIds.length}개 선택됨
                </span>
                <div style={{ flex: 1 }} />
                {selectedIds.length > 0 && (
                  <span style={{ fontSize: 12, color: "#92400e", fontWeight: 600, background: "#fee2e2", border: "1px solid #fca5a5", borderRadius: 6, padding: "6px 12px" }}>
                    {selectedIds.length}개를 삭제합니다
                  </span>
                )}
                <button className="btn-danger" onClick={handleDelete}>선택 삭제</button>
                <button className="btn-ghost" onClick={toggleDeleteMode}>취소</button>
              </div>
            )}
 
            <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
              <input className="input" style={{ width: 200 }} placeholder="🔍 품목명, 위치 검색" value={search} onChange={e => setSearch(e.target.value)} />
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {CATEGORIES.map(c => (
                  <span key={c} className={`chip ${category === c ? "active-chip" : "inactive-chip"}`} onClick={() => setCategory(c)}>{c}</span>
                ))}
              </div>
              <div style={{ flex: 1 }} />
              <button className="btn-warn" onClick={toggleDeleteMode}>{deleteMode ? "✕ 취소" : "🗑️ 품목 삭제"}</button>
              <button className="btn-primary" onClick={() => setShowModal(true)}>＋ 불출/입고 등록</button>
            </div>
 
            <div className="card" style={{ overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0" }}>
                    {deleteMode && (
                      <th style={{ padding: "13px 16px", width: 48 }}>
                        <div className={`custom-checkbox ${selectedIds.length === filteredItems.length && filteredItems.length > 0 ? "checked" : ""}`} onClick={toggleSelectAll}>
                          {selectedIds.length === filteredItems.length && filteredItems.length > 0 && <span style={{ color: "#fff", fontSize: 12 }}>✓</span>}
                        </div>
                      </th>
                    )}
                    {["품목명", "분류", "위치", "입고 수량", "출고 수량", "현재 재고", "재고율", "재입고"].map(h => (
                      <th key={h} style={{ padding: "13px 16px", textAlign: "left", color: "#334155", fontWeight: 700, fontSize: 11, letterSpacing: ".5px", textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item, i) => {
                    const { remain, pct } = stockRate(item);
                    const isLow = remain <= 10;
                    const barColor = pct > 50 ? "#22c55e" : pct > 20 ? "#f59e0b" : "#ef4444";
                    const isSelected = selectedIds.includes(item.id);
                    return (
                      <tr key={item.id} className={`row-hover ${isSelected ? "row-selected" : ""}`} style={{ borderBottom: "1px solid #f1f5f9", background: isSelected ? undefined : (i % 2 === 0 ? "#fff" : "#fafafa"), cursor: deleteMode ? "pointer" : "default" }} onClick={deleteMode ? () => toggleSelect(item.id) : undefined}>
                        {deleteMode && (
                          <td style={{ padding: "13px 16px" }}>
                            <div className={`custom-checkbox ${isSelected ? "checked" : ""}`}>
                              {isSelected && <span style={{ color: "#fff", fontSize: 12 }}>✓</span>}
                            </div>
                          </td>
                        )}
                        <td style={{ padding: "13px 16px", fontWeight: 600, color: "#0f172a" }}>
                          {isLow && <span style={{ marginRight: 6, fontSize: 11 }}>🔴</span>}{item.name}
                        </td>
                        <td style={{ padding: "13px 16px" }}><span className="badge" style={{ background: "#f1f5f9", color: "#334155", fontWeight: 700 }}>{item.category}</span></td>
                        <td style={{ padding: "13px 16px", color: "#2563eb", fontFamily: "monospace", fontSize: 12, fontWeight: 700 }}>{item.location}</td>
                        <td style={{ padding: "13px 16px", color: "#334155", fontWeight: 700 }}>{item.stockIn.toLocaleString()} {item.unit}</td>
                        <td style={{ padding: "13px 16px", color: "#dc2626", fontWeight: 700 }}>{item.stockOut.toLocaleString()} {item.unit}</td>
                        <td style={{ padding: "13px 16px", fontWeight: 700, color: isLow ? "#dc2626" : "#059669" }}>{remain.toLocaleString()} {item.unit}</td>
                        <td style={{ padding: "13px 16px", minWidth: 120 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div className="progress-bar" style={{ flex: 1 }}>
                              <div className="progress-fill" style={{ width: `${pct}%`, background: barColor }} />
                            </div>
                            <span style={{ fontSize: 11, color: "#94a3b8", minWidth: 30 }}>{pct}%</span>
                          </div>
                        </td>
                        <td style={{ padding: "10px 16px", minWidth: 160 }} onClick={e => e.stopPropagation()}>
                          {restockId === item.id ? (
                            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                              <input
                                type="number"
                                className="input"
                                style={{ width: 80, padding: "6px 10px", fontSize: 13 }}
                                placeholder="수량"
                                value={restockQty}
                                onChange={e => setRestockQty(e.target.value)}
                                autoFocus
                                onKeyDown={e => { if (e.key === "Enter") handleRestock(item); if (e.key === "Escape") { setRestockId(null); setRestockQty(""); } }}
                              />
                              <button onClick={() => handleRestock(item)} style={{ background: "#059669", color: "#fff", border: "none", borderRadius: 6, padding: "6px 10px", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>확인</button>
                              <button onClick={() => { setRestockId(null); setRestockQty(""); }} style={{ background: "#f1f5f9", color: "#64748b", border: "1px solid #e2e8f0", borderRadius: 6, padding: "6px 8px", cursor: "pointer", fontSize: 12 }}>✕</button>
                            </div>
                          ) : (
                            <button onClick={() => { setRestockId(item.id); setRestockQty(""); }} style={{ background: "#f0fdf4", color: "#059669", border: "1px solid #bbf7d0", borderRadius: 6, padding: "6px 14px", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>＋ 재입고</button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {filteredItems.length === 0 && (
                    <tr><td colSpan={deleteMode ? 9 : 8} style={{ padding: "40px", textAlign: "center", color: "#94a3b8" }}>검색 결과가 없습니다.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
 
        {/* 불출/입고 이력 탭 */}
        {tab === "불출/입고 이력" && (
          <div className="fade-up">
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
              <button className="btn-primary" onClick={() => setShowModal(true)}>＋ 불출/입고 등록</button>
            </div>
            <div className="card" style={{ overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0" }}>
                    {["일자", "품목명", "구분", "수량", "불출자", "요청 부서", "비고"].map(h => (
                      <th key={h} style={{ padding: "13px 16px", textAlign: "left", color: "#334155", fontWeight: 700, fontSize: 11, letterSpacing: ".5px", textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log, i) => {
                    const item = items.find(it => it.id === log.itemId);
                    return (
                      <tr key={log.id} className="row-hover" style={{ borderBottom: "1px solid #f1f5f9", background: i % 2 === 0 ? "#fff" : "#fafafa" }}>
                        <td style={{ padding: "13px 16px", color: "#334155", fontFamily: "monospace", fontSize: 12, fontWeight: 700 }}>{log.date}</td>
                        <td style={{ padding: "13px 16px", fontWeight: 700, color: "#0f172a" }}>{log.itemName}</td>
                        <td style={{ padding: "13px 16px" }}>
                          <span className={`badge ${log.type === "출고" ? "tag-out" : "tag-in"}`}>{log.type === "출고" ? "↑ 출고" : "↓ 입고"}</span>
                        </td>
                        <td style={{ padding: "13px 16px", fontWeight: 700, color: log.type === "출고" ? "#dc2626" : "#059669" }}>
                          {log.type === "출고" ? "-" : "+"}{log.qty.toLocaleString()} {item?.unit || "개"}
                        </td>
                        <td style={{ padding: "13px 16px", fontWeight: 700, color: "#0f172a" }}>{log.dispenser || "-"}</td>
                        <td style={{ padding: "13px 16px", fontWeight: 700, color: "#0f172a" }}>{log.requester}</td>
                        <td style={{ padding: "13px 16px", fontWeight: 600, color: "#475569", fontSize: 12 }}>{log.note || "-"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
 
        {/* 품목 등록 탭 */}
        {tab === "품목 등록" && (
          <div className="fade-up" style={{ maxWidth: 480 }}>
            <div className="card" style={{ padding: 28 }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", marginBottom: 24 }}>새 품목 등록</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {[
                  { label: "품목명 *", key: "name", type: "text", placeholder: "예: 롤업배너" },
                  { label: "초기 입고 수량 *", key: "stockIn", type: "number", placeholder: "예: 100" },
                  { label: "보관 위치 *", key: "location", type: "text", placeholder: "예: 1층/4층" },
                  { label: "단위", key: "unit", type: "text", placeholder: "예: 개, 부, 매" },
                ].map(f => (
                  <div key={f.key}>
                    <div className="label">{f.label}</div>
                    <input className="input" type={f.type} placeholder={f.placeholder} value={itemForm[f.key]} onChange={e => setItemForm(p => ({ ...p, [f.key]: e.target.value }))} />
                  </div>
                ))}
                <div>
                  <div className="label">분류</div>
                  <select className="select" style={{ width: "100%" }} value={itemForm.category} onChange={e => setItemForm(p => ({ ...p, category: e.target.value }))}>
                    {CATEGORIES.filter(c => c !== "전체").map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <button className="btn-primary" style={{ marginTop: 8, padding: "12px" }} onClick={handleItemSubmit}>등록하기</button>
              </div>
            </div>
          </div>
        )}
      </div>
 
      {/* 불출/입고 등록 모달 */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal fade-up" onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 17, fontWeight: 700, color: "#0f172a", marginBottom: 22 }}>불출 / 입고 등록</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
              <div>
                <div className="label">일자</div>
                <input className="input" type="date" value={logForm.date} onChange={e => setLogForm(p => ({ ...p, date: e.target.value }))} />
              </div>
              <div>
                <div className="label">품목 선택 *</div>
                <select className="select" style={{ width: "100%" }} value={logForm.itemId} onChange={e => setLogForm(p => ({ ...p, itemId: e.target.value }))}>
                  <option value="">-- 품목을 선택하세요 --</option>
                  {items.map(it => <option key={it.id} value={it.id}>{it.name} (현재 재고: {it.stockIn - it.stockOut}{it.unit})</option>)}
                </select>
              </div>
              <div>
                <div className="label">구분</div>
                <div style={{ display: "flex", gap: 8 }}>
                  {["출고", "입고"].map(t => (
                    <span key={t} className={`chip ${logForm.type === t ? "active-chip" : "inactive-chip"}`} style={{ flex: 1, textAlign: "center", padding: "10px 14px" }} onClick={() => setLogForm(p => ({ ...p, type: t }))}>{t === "출고" ? "↑ 출고" : "↓ 입고"}</span>
                  ))}
                </div>
              </div>
              <div>
                <div className="label">수량 *</div>
                <input className="input" type="number" placeholder="수량 입력" value={logForm.qty} onChange={e => setLogForm(p => ({ ...p, qty: e.target.value }))} />
              </div>
              <div>
                <div className="label">불출자</div>
                <input className="input" placeholder="예: 홍길동" value={logForm.dispenser} onChange={e => setLogForm(p => ({ ...p, dispenser: e.target.value }))} />
              </div>
              <div>
                <div className="label">요청 부서 *</div>
                <input className="input" placeholder="예: 마케팅팀" value={logForm.requester} onChange={e => setLogForm(p => ({ ...p, requester: e.target.value }))} />
              </div>
              <div>
                <div className="label">비고</div>
                <input className="input" placeholder="용도, 행사명 등 (선택)" value={logForm.note} onChange={e => setLogForm(p => ({ ...p, note: e.target.value }))} />
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
                <button className="btn-ghost" style={{ flex: 1 }} onClick={() => setShowModal(false)}>취소</button>
                <button className="btn-primary" style={{ flex: 2 }} onClick={handleLogSubmit}>등록 완료</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}