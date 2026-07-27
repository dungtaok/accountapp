import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = await getDb();
    const orders = await db.all(`
      SELECT * FROM orders 
      ORDER BY created_at DESC
    `);
    return NextResponse.json({ success: true, data: orders });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const { 
      type, total_amount, status,
      customer_name, customer_facebook, customer_phone, customer_address,
      order_description
    } = data;
    
    if (!type) {
      return NextResponse.json({ success: false, error: 'Thiếu loại đơn hàng (type)' }, { status: 400 });
    }

    const db = await getDb();
    const result = await db.run(
      `INSERT INTO orders (type, total_amount, status, customer_name, customer_facebook, customer_phone, customer_address, order_description) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [type, total_amount || 0, status || 'completed', customer_name || null, customer_facebook || null, customer_phone || null, customer_address || null, order_description || null]
    );

    return NextResponse.json({ success: true, id: result.lastID });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
