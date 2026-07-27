"use client";

import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, X, ChevronDown, ChevronUp } from "lucide-react";

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<any>(null);
  const [showCustomerFields, setShowCustomerFields] = useState(false);
  const [formData, setFormData] = useState({
    type: "outbound",
    total_amount: "",
    status: "completed",
    customer_name: "",
    customer_facebook: "",
    customer_phone: "",
    customer_address: "",
    order_description: ""
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/orders");
      const data = await res.json();
      if (data.success) setOrders(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (order = null) => {
    if (order) {
      setEditingOrder(order);
      setFormData({
        type: order.type,
        total_amount: order.total_amount.toString(),
        status: order.status,
        customer_name: order.customer_name || "",
        customer_facebook: order.customer_facebook || "",
        customer_phone: order.customer_phone || "",
        customer_address: order.customer_address || "",
        order_description: order.order_description || ""
      });
      setShowCustomerFields(order.type === 'outbound');
    } else {
      setEditingOrder(null);
      setFormData({ 
        type: "outbound", total_amount: "", status: "completed",
        customer_name: "", customer_facebook: "", customer_phone: "", customer_address: "",
        order_description: ""
      });
      setShowCustomerFields(true); // Default outbound
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      total_amount: Number(formData.total_amount) || 0,
    };

    // Nếu không phải xuất hàng, xóa thông tin KH
    if (payload.type !== 'outbound') {
      payload.customer_name = "";
      payload.customer_facebook = "";
      payload.customer_phone = "";
      payload.customer_address = "";
    }

    try {
      if (editingOrder) {
        await fetch(`/api/orders/${editingOrder.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } else {
        await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Có lỗi xảy ra!");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bạn có chắc chắn muốn xoá đơn hàng này?")) return;
    try {
      await fetch(`/api/orders/${id}`, { method: "DELETE" });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Quản lý Đơn hàng</h1>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          <Plus size={18} /> Tạo đơn mới
        </button>
      </div>

      <div className="card table-container">
        {loading ? (
          <div className="p-4 text-center">Đang tải dữ liệu...</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Loại</th>
                <th>Khách hàng</th>
                <th>Thông tin liên hệ</th>
                <th>Chi tiết đơn</th>
                <th>Tổng tiền</th>
                <th>Ngày tạo</th>
                <th className="text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center text-muted">Chưa có đơn hàng nào</td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id}>
                    <td className="font-semibold">#{order.id}</td>
                    <td>
                      {order.type === 'inbound' 
                        ? <span className="badge badge-warning">Nhập hàng</span> 
                        : <span className="badge badge-success">Bán hàng</span>}
                    </td>
                    <td className="font-semibold">{order.customer_name || '-'}</td>
                    <td className="text-sm text-muted">
                      {order.customer_phone ? <div>📞 {order.customer_phone}</div> : null}
                      {order.customer_facebook ? <div>📘 {order.customer_facebook}</div> : null}
                    </td>
                    <td className="text-sm">
                      {order.order_description ? <div style={{maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{order.order_description}</div> : '-'}
                    </td>
                    <td className="font-semibold">{formatCurrency(order.total_amount)}</td>
                    <td>{new Date(order.created_at).toLocaleDateString('vi-VN')}</td>
                    <td className="text-right flex gap-2 justify-end">
                      <button className="btn-icon" onClick={() => handleOpenModal(order)} title="Sửa">
                        <Edit2 size={18} />
                      </button>
                      <button className="btn-icon danger" onClick={() => handleDelete(order.id)} title="Xóa">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h2 className="modal-title">{editingOrder ? 'Sửa Đơn Hàng' : 'Tạo Đơn Mới'}</h2>
              <button className="btn-icon" onClick={() => setIsModalOpen(false)}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="grid-cards" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '0' }}>
                  <div className="form-group">
                    <label className="form-label">Loại giao dịch</label>
                    <select 
                      className="form-control"
                      value={formData.type}
                      onChange={(e) => {
                        setFormData({...formData, type: e.target.value});
                        setShowCustomerFields(e.target.value === 'outbound');
                      }}
                      disabled={!!editingOrder}
                    >
                      <option value="outbound">Bán hàng (Xuất)</option>
                      <option value="inbound">Nhập hàng (Nhập)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Tổng tiền (VNĐ)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      required
                      value={formData.total_amount}
                      onChange={(e) => setFormData({...formData, total_amount: e.target.value})}
                      placeholder="Nhập tổng tiền..."
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Thông tin chi tiết đơn hàng / Sản phẩm</label>
                  <textarea 
                    className="form-control" 
                    rows={3}
                    value={formData.order_description}
                    onChange={(e) => setFormData({...formData, order_description: e.target.value})}
                    placeholder="Nhập ghi chú, danh sách sản phẩm, số lượng..."
                  />
                </div>

                {showCustomerFields && (
                  <div style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', marginTop: '0.5rem' }}>
                    <h3 className="font-semibold text-sm mb-3 text-primary">Thông tin Khách Hàng (Tùy chọn)</h3>
                    
                    <div className="form-group">
                      <label className="form-label">Tên khách hàng</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.customer_name}
                        onChange={(e) => setFormData({...formData, customer_name: e.target.value})}
                        placeholder="Nhập tên khách hàng..."
                      />
                    </div>
                    
                    <div className="grid-cards" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '0' }}>
                      <div className="form-group">
                        <label className="form-label">Tên Facebook</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          value={formData.customer_facebook}
                          onChange={(e) => setFormData({...formData, customer_facebook: e.target.value})}
                          placeholder="Ví dụ: fb.com/..."
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Số điện thoại</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          value={formData.customer_phone}
                          onChange={(e) => setFormData({...formData, customer_phone: e.target.value})}
                          placeholder="Nhập SĐT..."
                        />
                      </div>
                    </div>

                    <div className="form-group mb-0">
                      <label className="form-label">Địa chỉ giao hàng</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.customer_address}
                        onChange={(e) => setFormData({...formData, customer_address: e.target.value})}
                        placeholder="Nhập địa chỉ..."
                      />
                    </div>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setIsModalOpen(false)}>
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingOrder ? 'Cập nhật' : 'Tạo đơn'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
