'use client';

import { Fragment, useEffect, useState, useCallback } from 'react';
import { useApi } from '@/hooks/useApi';

interface AuditLogEntry {
    id: string;
    table_name: string;
    operation: 'CREATE' | 'UPDATE' | 'DELETE' | 'RESTORE' | 'PURGE' | 'LOGIN' | 'LOGOUT' | 'FAILED_LOGIN';
    record_id: string;
    old_data: Record<string, unknown> | null;
    new_data: Record<string, unknown> | null;
    changed_by: string | null;
    ip_address: string | null;
    created_at: string;
}

const OPERATION_STYLES: Record<string, string> = {
    CREATE: 'bg-success/10 text-success',
    UPDATE: 'bg-primary/10 text-primary',
    DELETE: 'bg-error/10 text-error',
    RESTORE: 'bg-success/10 text-success',
    PURGE: 'bg-error/10 text-error',
    LOGIN: 'bg-primary/10 text-primary',
    LOGOUT: 'bg-text-muted/10 text-text-muted',
    FAILED_LOGIN: 'bg-error/10 text-error',
};

function formatDate(iso: string): string {
    return new Date(iso).toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', hour12: true,
    });
}

export default function AuditLogPage() {
    const { get } = useApi();
    const [logs, setLogs]       = useState<AuditLogEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage]       = useState(1);
    const [total, setTotal]     = useState(0);
    const [table, setTable]     = useState('');
    const [operation, setOp]    = useState('');
    const [expanded, setExpanded] = useState<string | null>(null);

    const LIMIT = 25;

    const loadLogs = useCallback(async () => {
        setLoading(true);
        const params = new URLSearchParams({
            page: String(page),
            limit: String(LIMIT),
            ...(table     && { table }),
            ...(operation && { operation }),
        });
        const res = await get<AuditLogEntry[]>(`/api/v1/settings/audit-logs?${params}`);
        if (res.success && res.data) {
            setLogs(res.data);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            setTotal((res as any).pagination?.total ?? 0);
        }
        setLoading(false);
    }, [get, page, table, operation]);

    useEffect(() => {
        void Promise.resolve().then(loadLogs);
    }, [loadLogs]);

    const totalPages = Math.ceil(total / LIMIT);

    const auditStats = [
        {
            label: 'Entries',
            value: loading ? '-' : total,
            detail: 'Total matching logs',
        },
        {
            label: 'Showing',
            value: loading ? '-' : logs.length,
            detail: `Page ${page}${totalPages > 0 ? ` of ${totalPages}` : ''}`,
        },
    ];

    return (
        <div className="mx-auto w-full max-w-[1500px] px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
            <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">Audit Log</h1>
                    <p className="mt-2 max-w-2xl text-sm text-text-secondary">
                        Track data changes across catalog, content, orders, and settings.
                    </p>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:min-w-80">
                    {auditStats.map((item) => (
                        <div key={item.label} className="rounded-lg border border-border bg-background-secondary/80 px-3 py-2">
                            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted">{item.label}</p>
                            <p className="mt-1 text-lg font-bold leading-none text-text-primary">{item.value}</p>
                            <p className="mt-1 truncate text-[10px] text-text-muted">{item.detail}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="admin-panel mb-4 p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Audit Filters</p>
                    <button
                        onClick={() => { setTable(''); setOp(''); setPage(1); }}
                        className="text-xs font-semibold text-primary hover:text-primary-light sm:text-sm"
                    >
                        Reset
                    </button>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div>
                        <label className="admin-label">Table</label>
                        <select
                            className="admin-input mt-1 w-full"
                            value={table}
                            onChange={e => { setTable(e.target.value); setPage(1); }}
                        >
                            <option value="">All tables</option>
                            {['products', 'categories', 'orders', 'hero_sections', 'process_steps',
                              'page_sections', 'site_config', 'testimonials', 'banners'].map(t => (
                                <option key={t} value={t}>{t}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="admin-label">Operation</label>
                        <select
                            className="admin-input mt-1 w-full"
                            value={operation}
                            onChange={e => { setOp(e.target.value); setPage(1); }}
                        >
                            <option value="">All operations</option>
                            <option value="CREATE">CREATE</option>
                            <option value="UPDATE">UPDATE</option>
                            <option value="DELETE">DELETE</option>
                        </select>
                    </div>
                    <div className="col-span-2 grid grid-cols-3 gap-2 sm:col-span-1">
                        {['CREATE', 'UPDATE', 'DELETE'].map(op => (
                            <button
                                key={op}
                                onClick={() => { setOp(operation === op ? '' : op); setPage(1); }}
                                className={`rounded-lg border px-2 py-2 text-[10px] font-semibold transition-all sm:text-xs ${
                                    operation === op
                                        ? 'border-primary/40 bg-primary/10 text-primary'
                                        : 'border-border bg-background/40 text-text-secondary hover:border-primary/25 hover:bg-primary/5'
                                }`}
                            >
                                {op}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="admin-panel mb-4 p-4 sm:p-5">
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {[
                        ['Creates', 'CREATE', 'New records'],
                        ['Updates', 'UPDATE', 'Changed records'],
                        ['Deletes', 'DELETE', 'Removed records'],
                    ].map(([label, op, detail]) => (
                        <button
                            key={op}
                            onClick={() => { setOp(operation === op ? '' : op); setPage(1); }}
                            className={`group rounded-lg border p-2.5 text-left transition-all sm:p-3 ${
                                operation === op
                                    ? 'border-primary/40 bg-primary/10'
                                    : 'border-border bg-background/40 hover:border-primary/25 hover:bg-primary/5'
                            }`}
                        >
                            <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15">
                                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 4.5v15m7.5-7.5h-15" />
                                </svg>
                            </div>
                            <p className="truncate text-xs font-semibold leading-4 text-text-primary sm:text-sm">{label}</p>
                            <p className="mt-0.5 line-clamp-1 text-[10px] leading-3 text-text-muted sm:text-xs sm:leading-4">{detail}</p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            <div className="admin-card overflow-hidden p-0">
                {loading ? (
                    <div className="space-y-0">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="flex gap-4 p-4 border-b border-border animate-pulse">
                                <div className="h-4 w-16 bg-surface-hover rounded" />
                                <div className="h-4 w-24 bg-surface-hover rounded" />
                                <div className="h-4 flex-1 bg-surface-hover rounded" />
                                <div className="h-4 w-32 bg-surface-hover rounded" />
                            </div>
                        ))}
                    </div>
                ) : logs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-text-muted">
                        <svg className="w-12 h-12 mb-3 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
                        </svg>
                        <p className="font-medium">No audit logs found</p>
                        <p className="text-xs mt-1">Logs appear here after data changes are made</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-border bg-surface-hover">
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">Op</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">Table</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">Record ID</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">Changed By</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">When</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">Details</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {logs.map(log => (
                                    <Fragment key={log.id}>
                                        <tr key={log.id} className="hover:bg-surface-hover/50 transition-colors">
                                            <td className="px-4 py-3">
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${OPERATION_STYLES[log.operation] || ''}`}>
                                                    {log.operation}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 font-mono text-xs text-text-secondary">{log.table_name}</td>
                                            <td className="px-4 py-3 font-mono text-xs text-text-muted truncate max-w-[120px]">{log.record_id}</td>
                                            <td className="px-4 py-3 text-xs text-text-secondary">{log.changed_by ?? '—'}</td>
                                            <td className="px-4 py-3 text-xs text-text-muted whitespace-nowrap">{formatDate(log.created_at)}</td>
                                            <td className="px-4 py-3">
                                                <button
                                                    onClick={() => setExpanded(expanded === log.id ? null : log.id)}
                                                    className="text-xs text-primary hover:underline"
                                                >
                                                    {expanded === log.id ? 'Hide' : 'Show'}
                                                </button>
                                            </td>
                                        </tr>
                                        {expanded === log.id && (
                                            <tr key={`${log.id}-detail`} className="bg-surface-hover/30">
                                                <td colSpan={6} className="px-4 pb-4 pt-2">
                                                    <div className="grid grid-cols-2 gap-3 text-xs">
                                                        {log.old_data && (
                                                            <div>
                                                                <p className="font-semibold text-text-muted mb-1">Before</p>
                                                                <pre className="bg-surface rounded-lg p-3 overflow-auto max-h-40 font-mono text-text-secondary border border-border">
                                                                    {JSON.stringify(log.old_data, null, 2)}
                                                                </pre>
                                                            </div>
                                                        )}
                                                        {log.new_data && (
                                                            <div>
                                                                <p className="font-semibold text-text-muted mb-1">After</p>
                                                                <pre className="bg-surface rounded-lg p-3 overflow-auto max-h-40 font-mono text-text-secondary border border-border">
                                                                    {JSON.stringify(log.new_data, null, 2)}
                                                                </pre>
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </Fragment>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 text-sm text-text-secondary">
                    <span>{total} total entries</span>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="btn-admin btn-admin-secondary text-xs disabled:opacity-40"
                        >
                            ← Prev
                        </button>
                        <span className="px-2">Page {page} of {totalPages}</span>
                        <button
                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                            disabled={page === totalPages}
                            className="btn-admin btn-admin-secondary text-xs disabled:opacity-40"
                        >
                            Next →
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
