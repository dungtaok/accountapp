"use client";

import { useEffect, useState } from "react";
import { DollarSign, TrendingUp, TrendingDown, Users, Package } from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setStats(data.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div>Đang tải dữ liệu...</div>;
  }

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('vi-VN', {
      hour: '2-digit', minute:'2-digit', day: '2-digit', month: '2-digit', year: 'numeric'
    });
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Tổng quan</h1>
      </div>

      <div className="grid-cards">
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-muted font-semibold">Doanh Thu (Bán ra)</h3>
            <div className="btn-icon" style={{ backgroundColor: '#d1fae5', color: '#059669' }}>
              <TrendingUp size={20} />
            </div>
          </div>
          <p className="text-2xl font-bold" style={{ color: '#059669' }}>
            {formatCurrency(stats?.revenue || 0)}
          </p>
        </div>

        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-muted font-semibold">Chi Phí (Nhập vào)</h3>
            <div className="btn-icon" style={{ backgroundColor: '#fee2e2', color: '#dc2626' }}>
              <TrendingDown size={20} />
            </div>
          </div>
          <p className="text-2xl font-bold" style={{ color: '#dc2626' }}>
            {formatCurrency(stats?.cost || 0)}
          </p>
        </div>

        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-muted font-semibold">Lợi Nhuận</h3>
            <div className="btn-icon" style={{ backgroundColor: '#e0e7ff', color: '#4f46e5' }}>
              <DollarSign size={20} />
            </div>
          </div>
          <p className="text-2xl font-bold" style={{ color: '#4f46e5' }}>
            {formatCurrency(stats?.profit || 0)}
          </p>
        </div>

        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-muted font-semibold">Tổng Đơn Hàng</h3>
            <div className="btn-icon" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>
              <Package size={20} />
            </div>
          </div>
          <p className="text-2xl font-bold" style={{ color: '#d97706' }}>
            {stats?.totalOrders || 0} đơn
          </p>
        </div>
      </div>

      <h2 className="text-xl font-bold mb-4">Giao dịch gần đây</h2>
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Loại giao dịch</th>
              <th>Khách hàng</th>
              <th>Thời gian</th>
              <th>Tổng tiền</th>
            </tr>
          </thead>
          <tbody>
            {stats?.recentOrders?.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center text-muted">Chưa có giao dịch nào</td>
              </tr>
            ) : (
              stats?.recentOrders?.map((order: any) => (
                <tr key={order.id}>
                  <td className="font-semibold">#{order.id}</td>
                  <td>
                    {order.type === 'inbound' 
                      ? <span className="badge badge-warning">Nhập hàng</span> 
                      : <span className="badge badge-success">Bán hàng</span>}
                  </td>
                  <td>{order.customer_name || 'Khách vãng lai'}</td>
                  <td>{formatDate(order.created_at)}</td>
                  <td className="font-semibold">{formatCurrency(order.total_amount)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
