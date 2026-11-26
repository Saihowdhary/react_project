import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import './PtmEntries.css';

const API_BASE = 'http://localhost:3000';

function PtmEntries() {
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [lastUpdated, setLastUpdated] = useState(null);
    const [connected, setConnected] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [newRowKeys, setNewRowKeys] = useState(new Set());
    const [toast, setToast] = useState('');
    const socketRef = useRef(null);
    const prevKeysRef = useRef(null);
    const toastTimerRef = useRef(null);
    const flashTimerRef = useRef(null);

    const rowKey = (row, idx) => `${row.empNo}-${row.absenceBeginDate}-${idx}`;

    const applyIncomingEntries = (data, { isFirstLoad }) => {
        const nextKeys = new Set(data.map(rowKey));

        if (!isFirstLoad && prevKeysRef.current) {
            const addedOrChanged = [...nextKeys].filter((k) => !prevKeysRef.current.has(k));
            if (addedOrChanged.length > 0) {
                setNewRowKeys(new Set(addedOrChanged));
                setToast(
                    addedOrChanged.length === 1
                        ? '1 PTM entry updated'
                        : `${addedOrChanged.length} PTM entries updated`
                );

                clearTimeout(flashTimerRef.current);
                flashTimerRef.current = setTimeout(() => setNewRowKeys(new Set()), 4000);

                clearTimeout(toastTimerRef.current);
                toastTimerRef.current = setTimeout(() => setToast(''), 4000);
            }
        }

        prevKeysRef.current = nextKeys;
        setEntries(data);
        setLastUpdated(new Date());
    };

    useEffect(() => {
        let isMounted = true;

        async function loadInitial() {
            try {
                const response = await fetch(`${API_BASE}/api/ptm`);
                const data = await response.json();
                if (!response.ok) {
                    throw new Error(data.message || 'Unable to load PTM entries.');
                }
                if (isMounted) {
                    applyIncomingEntries(data, { isFirstLoad: true });
                }
            } catch (err) {
                if (isMounted) setError(err.message);
            } finally {
                if (isMounted) setLoading(false);
            }
        }

        loadInitial();

        const socket = io(API_BASE);
        socketRef.current = socket;

        socket.on('connect', () => setConnected(true));
        socket.on('disconnect', () => setConnected(false));
        socket.on('ptmUpdate', (data) => {
            applyIncomingEntries(data, { isFirstLoad: false });
        });

        return () => {
            isMounted = false;
            clearTimeout(toastTimerRef.current);
            clearTimeout(flashTimerRef.current);
            socket.disconnect();
        };
    }, []);

    const trimmedSearch = searchTerm.trim().toLowerCase();
    const statusOptions = [...new Set(entries.map((row) => row.status).filter(Boolean))];
    const filteredEntries = entries
        .filter((row) => (trimmedSearch ? String(row.empNo ?? '').toLowerCase().includes(trimmedSearch) : true))
        .filter((row) => (statusFilter === 'ALL' ? true : row.status === statusFilter));

    const totalHours = entries.reduce((sum, row) => sum + (Number(row.hours) || 0), 0);
    const statusCounts = entries.reduce((acc, row) => {
        const key = row.status || 'UNKNOWN';
        acc[key] = (acc[key] || 0) + 1;
        return acc;
    }, {});

    return (
        <div className="ptm-screen">
            {toast && <div className="ptm-toast">🔔 {toast}</div>}

            <div className="ptm-header-row">
                <h2>PTM Entry Inquiry</h2>
                <span className={`ptm-status ${connected ? 'live' : 'offline'}`}>
                    {connected ? '● LIVE' : '○ DISCONNECTED'}
                </span>
            </div>

            {lastUpdated && (
                <p className="ptm-updated">Last updated: {lastUpdated.toLocaleTimeString()}</p>
            )}

            {!loading && !error && (
                <div className="ptm-stats-row">
                    <div className="ptm-stat-card">
                        <span className="ptm-stat-value">{entries.length}</span>
                        <span className="ptm-stat-label">Total Entries</span>
                    </div>
                    <div className="ptm-stat-card">
                        <span className="ptm-stat-value">{totalHours.toFixed(1)}</span>
                        <span className="ptm-stat-label">Total Hours</span>
                    </div>
                    {Object.entries(statusCounts).map(([status, count]) => (
                        <div className="ptm-stat-card" key={status}>
                            <span className="ptm-stat-value">{count}</span>
                            <span className="ptm-stat-label">{status}</span>
                        </div>
                    ))}
                </div>
            )}

            <div className="ptm-search-row">
                <input
                    type="text"
                    className="ptm-search-input"
                    placeholder="Search by PTM / Employee number..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                    <button
                        type="button"
                        className="ptm-search-clear"
                        onClick={() => setSearchTerm('')}
                    >
                        Clear
                    </button>
                )}

                {statusOptions.length > 0 && (
                    <select
                        className="ptm-status-filter"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="ALL">All Statuses</option>
                        {statusOptions.map((status) => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                )}
            </div>

            {loading && <p>Loading PTM entries...</p>}
            {error && <p className="ptm-error">{error}</p>}

            {!loading && !error && (
                <table className="ptm-table">
                    <thead>
                        <tr>
                            <th>Emp#</th>
                            <th>Absence Begin Date</th>
                            <th>Absence Begin Time</th>
                            <th>Return Date</th>
                            <th>Return Time</th>
                            <th>Reason</th>
                            <th>Status</th>
                            <th>Hours</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredEntries.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="ptm-empty">
                                    {trimmedSearch
                                        ? `No PTM entries found for "${searchTerm}".`
                                        : 'No PTM entries found.'}
                                </td>
                            </tr>
                        ) : (
                            filteredEntries.map((row, idx) => {
                                const key = rowKey(row, idx);
                                return (
                                    <tr key={key} className={newRowKeys.has(key) ? 'ptm-row-new' : ''}>
                                        <td>{row.empNo}</td>
                                        <td>{row.absenceBeginDate}</td>
                                        <td>{row.absenceBeginTime}</td>
                                        <td>{row.returnDate}</td>
                                        <td>{row.returnTime}</td>
                                        <td>{row.reasonCode}</td>
                                        <td>{row.status}</td>
                                        <td>{row.hours}</td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default PtmEntries;
