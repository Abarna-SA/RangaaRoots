'use client';

import { useEffect, useState } from 'react';
import { useApi } from '@/hooks/useApi';
import toast from 'react-hot-toast';
import { formatPrice, formatDate, ORDER_STATUSES } from '@rangaa/shared';
import type { Order } from '@rangaa/shared';

export default function OrdersPage() {
    const { get, put } = useApi();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('');
    const [search, setSearch] = useState('');

    async function fetchOrders(showLoader = true) {
        if (showLoader) setLoading(true);
        let path = '/api/v1/orders?';
        if (statusFilter) path += `status=${statusFilter}&`;
        if (search) path += `search=${search}&`;
        const res = await get<Order[]>(path);
        if (res.success && Array.isArray(res.data)) setOrders(res.data);
        setLoading(false);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { fetchOrders(false); }, [statusFilter, search]);

    async function updateStatus(id: string, status: string) {
        const res = await put(`/api/v1/orders/${id}`, { status });
        if (res.success) { toast.success(`Order ${status}`); fetchOrders(); }
        else toast.error('Failed');
    }

    const statusColors: Record<string, string> = {
        pending: 'badge-warning', confirmed: 'badge-info', processing: 'badge-info',
        shipping: 'badge-warning', delivered: 'badge-success', cancelled: 'badge-error',
    };

    return (
        <div className="p-8">
            <div className="flex items-center justify-between mb-6">
                <div><h1 className="text-2xl font-bold text-text-primary">Orders</h1><p className="text-sm text-text-secondary mt-1">{orders.length} orders</p></div>
            </div>

            <div className="flex gap-4 mb-6">
                <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or order #..." className="admin-input flex-1 max-w-md" />
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="admin-input">
                    <option value="">All statuses</option>
                    {ORDER_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
            </div>

            <div className="admin-card p-0 overflow-hidden">
                {loading ? <div className="p-8 text-center text-text-muted">Loading...</div> : orders.length === 0 ? <div className="p-12 text-center text-text-muted">No orders found</div> : (
                    <div className="overflow-x-auto">
                        <table className="admin-table">
                            <thead><tr><th>Order #</th><th>Customer</th><th>Amount</th><th>Status</th><th>Date</th><th className="text-right">Actions</th></tr></thead>
                            <tbody>
                                {orders.map(order => (
                                    <tr key={order.id}>
                                        <td className="font-medium text-text-primary">{order.order_number}</td>
                                        <td><p>{order.customer_name}</p><p className="text-xs text-text-muted">{order.customer_phone}</p></td>
                                        <td className="font-medium text-text-primary">{formatPrice(order.total_amount)}</td>
                                        <td><span className={`badge ${statusColors[order.status] || 'badge-info'}`}>{order.status}</span></td>
                                        <td className="text-text-muted">{formatDate(order.created_at)}</td>
                                        <td className="text-right">
                                            <select
                                                value={order.status}
                                                onChange={e => updateStatus(order.id, e.target.value)}
                                                className="admin-input text-xs py-1"
                                            >
                                                {ORDER_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
