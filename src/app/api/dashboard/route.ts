import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = await getDb();
    
    // Revenue (Tổng tiền các đơn bán)
    const revenueResult = await db.get(`
      SELECT SUM(total_amount) as total 
      FROM orders 
      WHERE type = 'outbound' AND status = 'completed'
    `);
    const revenue = revenueResult?.total || 0;

    // Cost (Tổng tiền các đơn nhập)
    const costResult = await db.get(`
      SELECT SUM(total_amount) as total 
      FROM orders 
      WHERE type = 'inbound' AND status = 'completed'
    `);
    const cost = costResult?.total || 0;

    const profit = revenue - cost;

    // Recent orders
    const recentOrders = await db.all(`
      SELECT id, type, total_amount, created_at, customer_name
      FROM orders
      ORDER BY created_at DESC
      LIMIT 5
    `);

    // Total orders count
    const totalOrdersResult = await db.get(`SELECT COUNT(*) as count FROM orders`);
    const totalOrders = totalOrdersResult?.count || 0;

    // Thống kê theo tháng thực tế
    const monthlyStats = await db.all(`
      SELECT 
        strftime('%Y-%m', created_at) as month, 
        type, 
        SUM(total_amount) as total 
      FROM orders 
      WHERE status = 'completed'
      GROUP BY month, type 
      ORDER BY month ASC
    `);

    // Xử lý dữ liệu gộp theo tháng cho frontend
    const monthlyMap = new Map();
    monthlyStats.forEach((stat: any) => {
      if (!monthlyMap.has(stat.month)) {
        monthlyMap.set(stat.month, { name: stat.month, 'Doanh thu': 0, 'Chi phí': 0 });
      }
      const data = monthlyMap.get(stat.month);
      if (stat.type === 'outbound') {
        data['Doanh thu'] = stat.total;
      } else if (stat.type === 'inbound') {
        data['Chi phí'] = stat.total;
      }
    });

    const monthlyChartData = Array.from(monthlyMap.values());

    return NextResponse.json({
      success: true,
      data: {
        revenue,
        cost,
        profit,
        totalOrders,
        recentOrders,
        monthlyChartData
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
