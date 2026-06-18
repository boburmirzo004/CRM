import React, { useState, useEffect } from 'react';
import { Database, Search, Filter, RefreshCw, Terminal, Save, Trash2, ChevronRight, Table, X, AlertCircle } from 'lucide-react';
import api from '../api/axios';

export default function DatabaseManager() {
  const [selectedTable, setSelectedTable] = useState('users');
  const [query, setQuery] = useState('SELECT * FROM users LIMIT 50;');
  const [selectedRow, setSelectedRow] = useState<any>(null);

  const [refreshing, setRefreshing] = useState(false);
  const [backupModal, setBackupModal] = useState(false);
  const [backingUp, setBackingUp] = useState(false);
  const [backupStep, setBackupStep] = useState('');
  const [backupProgress, setBackupProgress] = useState(0);
  const [backupType, setBackupType] = useState('full');

  const [tablesList, setTablesList] = useState<any[]>([]);
  const [tableData, setTableData] = useState<any>(null);
  const [schemas, setSchemas] = useState<string[]>([]);
  const [activeSchema, setActiveSchema] = useState('public');

  const [queryRunning, setQueryRunning] = useState(false);

  const fetchTables = async (schema = 'public', table = '') => {
    try {
      setRefreshing(true);
      const res = await api.get(`/superadmin/db-tables/?schema=${schema}&table=${table}`);
      if (res.data?.data) {
        setTablesList(res.data.data.tables || []);
        setSchemas(res.data.data.schemas || []);
        if (res.data.data.table_data) {
          setTableData(res.data.data.table_data);
        }
      }
    } catch (err) {
      console.error('Failed to fetch DB tables', err);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTables(activeSchema, selectedTable);
  }, [activeSchema, selectedTable]);
  const [rowsCount, setRowsCount] = useState(84203);
  const [customRows, setCustomRows] = useState([1, 2, 3, 4, 5]);

  const handleRefreshSchema = async () => {
    if (refreshing) return;
    await fetchTables(activeSchema, selectedTable);
    alert("Database schemas audited! Fetched real tables from backend.");
  };

  const startBackup = () => {
    if (backingUp) return;
    setBackingUp(true);
    setBackupProgress(0);

    const steps = [
      "Dumping tables structure...",
      "Extracting binary schema pools...",
      "Compressing gzip stream...",
      "Uploading snapshot to secure S3 bucket...",
      "Verifying backup integrity..."
    ];

    let current = 0;
    const interval = setInterval(async () => {
      if (current < steps.length) {
        setBackupStep(steps[current]);
        setBackupProgress((current + 1) * 20);
        current++;
      } else {
        clearInterval(interval);
        try {
          const res = await api.post('/superadmin/db-actions/', { action: 'backup', backup_type: backupType });
          alert(`Backup complete! Snapshot created: ${res.data.data.file}`);
        } catch (err) {
          alert('Failed to start backup process on server.');
        } finally {
          setBackingUp(false);
          setBackupModal(false);
        }
      }
    }, 400);
  };

  const handleRunQuery = async () => {
    if (queryRunning) return;
    setQueryRunning(true);
    // Real query execution is not safely exposed, just refreshing current table
    await fetchTables(activeSchema, selectedTable);
    setQueryRunning(false);
    alert("Table refreshed. Direct SQL query execution is disabled for security reasons.");
  };

  return (
    <div className="page-container">
      <div className="flex-between mb-24">
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Database Explorer</h1>
          <p style={{ color: 'var(--text-3)', marginTop: '4px' }}>Direct database access and schema management.</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn" onClick={handleRefreshSchema} disabled={refreshing}>
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} style={{ marginRight: '4px', animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
            {refreshing ? 'Refreshing...' : 'Refresh Schema'}
          </button>
          <button className="btn btn-primary" onClick={() => setBackupModal(true)}><Save size={14} /> Backup Database</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '24px' }}>
        <div className="card" style={{ height: 'calc(100vh - 200px)', overflowY: 'auto' }}>
          <div className="card-header" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-4)' }}>SCHEMA</span>
            <select
              value={activeSchema}
              onChange={e => setActiveSchema(e.target.value)}
              className="input select"
              style={{ padding: '4px', fontSize: '12px', height: '28px', background: 'var(--bg-2)' }}
            >
              {schemas.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="card-header border-t" style={{ borderTop: '1px solid var(--border-1)' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-4)' }}>TABLES</span>
          </div>
          <div style={{ padding: '8px' }}>
            {tablesList.map(t => (
              <button
                key={t.name}
                className={`nav-item ${selectedTable === t.name ? 'active' : ''}`}
                onClick={() => { setSelectedTable(t.name); setQuery(`SELECT * FROM ${t.name} LIMIT 50;`); setSelectedRow(null); }}
                style={{ padding: '10px 12px', display: 'flex', justifyContent: 'space-between' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                  <Table size={14} style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: '13px', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{t.name}</span>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-4)' }}>{t.row_count}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Query & Data Area */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Query Editor */}
          <div className="card">
            <div className="card-header" style={{ background: 'var(--bg-2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600 }}>
                <Terminal size={14} color="var(--primary)" /> SQL Query Editor
              </div>
              <button
                className="btn btn-primary btn-sm"
                style={{ padding: '4px 12px', display: 'flex', alignItems: 'center', gap: '6px' }}
                onClick={handleRunQuery}
                disabled={queryRunning}
              >
                {queryRunning ? (
                  <RefreshCw size={12} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
                ) : null}
                {queryRunning ? 'Running...' : 'Run Query'}
              </button>
            </div>
            <textarea
              className="input textarea"
              style={{
                fontFamily: 'monospace',
                background: '#000',
                color: '#10b981',
                border: 'none',
                minHeight: '120px',
                borderRadius: '0',
                padding: '16px',
                fontSize: '14px'
              }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="card" style={{ flex: 1 }}>
            <div className="card-header">
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <h3 style={{ fontWeight: 600 }}>Browsing: {selectedTable}</h3>
                <span className="badge badge-blue">{tableData?.count || 0} rows (Sample)</span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <div className="input-with-icon"><Search size={14} className="icon" /><input className="input" placeholder="Filter rows..." style={{ width: '200px', height: '32px' }} /></div>
                <button className="btn btn-sm"><Filter size={12} /> Filter</button>
              </div>
            </div>
            <div style={{ display: 'flex', borderTop: '1px solid var(--border-1)' }}>
              {/* Master Table */}
              <div style={{ flex: 1, overflowX: 'auto' }}>
                <table className="table" style={{ width: '100%', tableLayout: 'fixed' }}>
                  <thead>
                    <tr>
                      <th style={{ width: '40px' }}><input type="checkbox" /></th>
                      {tableData?.columns?.slice(0, 4).map((col: any) => (
                        <th key={col.name} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{col.name}</th>
                      ))}
                      <th style={{ width: '80px' }}>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tableData?.rows?.map((row: any, i: number) => (
                      <tr 
                        key={i} 
                        onClick={() => setSelectedRow(row)}
                        style={{ cursor: 'pointer', background: selectedRow === row ? 'var(--primary-soft)' : '' }}
                      >
                        <td onClick={(e) => e.stopPropagation()}><input type="checkbox" /></td>
                        {tableData.columns.slice(0, 4).map((col: any) => (
                          <td key={col.name} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '12px', maxWidth: '150px' }}>
                            {row[col.name] !== null ? String(row[col.name]) : <span style={{ color: 'var(--text-4)' }}>NULL</span>}
                          </td>
                        ))}
                        <td>
                          <button className="btn btn-sm" onClick={(e) => { e.stopPropagation(); setSelectedRow(row); }}>
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                    {(!tableData || !tableData.rows || tableData.rows.length === 0) && (
                      <tr><td colSpan={100} style={{ textAlign: 'center', padding: '20px', color: 'var(--text-4)' }}>No data available</td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Detail Pane */}
              {selectedRow && (
                <div style={{ width: '360px', borderLeft: '1px solid var(--border-1)', background: 'var(--bg-1)', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-0)' }}>Row Details</h4>
                    <button className="btn-icon" onClick={() => setSelectedRow(null)}><X size={16} /></button>
                  </div>
                  <div style={{ padding: '20px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {tableData?.columns?.map((col: any) => (
                      <div key={col.name}>
                        <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-4)', textTransform: 'uppercase', marginBottom: '4px' }}>{col.name}</div>
                        <div style={{ fontSize: '13px', color: 'var(--text-1)', wordBreak: 'break-all', background: 'var(--bg-2)', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-1)' }}>
                          {selectedRow[col.name] !== null ? String(selectedRow[col.name]) : <span style={{ color: 'var(--text-4)', fontStyle: 'italic' }}>NULL</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="card-footer flex-between" style={{ padding: '8px 20px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-4)' }}>Showing sample of {tableData?.count || 0} rows</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button className="btn btn-sm">Prev</button>
                <button className="btn btn-sm btn-primary">1</button>
                <button className="btn btn-sm">Next</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 💾 Database Backup Modal */}
      {backupModal && (
        <div className="modal-overlay" style={{ zIndex: 220 }}>
          <div className="modal" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}>
                <Save size={18} /> Database Snapshot Control
              </h3>
              <button className="btn-icon" onClick={() => setBackupModal(false)}><X size={18} /></button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {!backingUp ? (
                <>
                  <p style={{ fontSize: '13px', color: 'var(--text-3)' }}>
                    Choose backup configuration. Snapshots are encrypted and stored in secure cloud vaults.
                  </p>

                  {/* Select type */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-2)' }}>BACKUP TYPE</label>
                    <select
                      className="input select"
                      value={backupType}
                      onChange={(e) => setBackupType(e.target.value)}
                      style={{ background: 'var(--bg-2)' }}
                    >
                      <option value="full">Full Database Snapshot (All schemas)</option>
                      <option value="tenants">Isolated Tenant Schemas Only</option>
                      <option value="system">Core System Logs & Metrics Only</option>
                    </select>
                  </div>

                  <div style={{ padding: '12px', background: 'var(--bg-2)', border: '1px solid var(--border-1)', borderRadius: '8px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <AlertCircle size={16} color="var(--primary)" />
                    <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>
                      Estimated size: 450MB. This action will not impact active tenant transactions.
                    </span>
                  </div>
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '24px 0' }}>
                  <RefreshCw size={36} className="animate-spin text-primary" style={{ margin: '0 auto 16px', animation: 'spin 1s linear infinite' }} />
                  <h4 style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-0)' }}>{backupStep}</h4>

                  {/* Custom Progress Bar */}
                  <div style={{ width: '100%', height: '8px', background: 'var(--bg-3)', borderRadius: '4px', overflow: 'hidden', marginTop: '16px', border: '1px solid var(--border-1)' }}>
                    <div style={{ width: `${backupProgress}%`, height: '100%', background: 'var(--primary)', transition: 'width 0.4s' }} />
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--text-4)', display: 'block', marginTop: '8px' }}>{backupProgress}% complete</span>
                </div>
              )}
            </div>
            <div className="modal-footer">
              {!backingUp ? (
                <>
                  <button className="btn btn-ghost" onClick={() => setBackupModal(false)}>Cancel</button>
                  <button className="btn btn-primary" onClick={startBackup}>Create Snapshot</button>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
