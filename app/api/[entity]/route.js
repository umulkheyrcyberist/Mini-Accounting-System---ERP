import { NextResponse } from "next/server";
import { load, save } from "../../../lib/db";

export const dynamic = "force-dynamic";

const ENTITIES = ["customers", "products", "invoices", "expenses"];
const fail = (error, status = 400) => NextResponse.json({ error }, { status });

export async function GET(_req, { params }) {
  if (!ENTITIES.includes(params.entity)) return fail("Not found", 404);
  return NextResponse.json(load()[params.entity]);
}

export async function POST(req, { params }) {
  const { entity } = params;
  if (!ENTITIES.includes(entity)) return fail("Not found", 404);
  const body = await req.json();
  const db = load();
  const rec = { ...body, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5) };

  if (entity === "invoices") {
    const p = db.products.find((x) => x.id === body.productId);
    const c = db.customers.find((x) => x.id === body.customerId);
    const qty = Number(body.qty);
    if (!p || !c || !(qty > 0)) return fail("Pick a customer, a product and a quantity.");
    if (qty > p.stock) return fail(`Only ${p.stock} of ${p.name} in stock.`);
    p.stock -= qty;
    Object.assign(rec, {
      number: "INV-" + (1001 + db.invoices.length),
      customer: c.name,
      product: p.name,
      qty,
      total: p.price * qty,
      status: "unpaid",
      date: new Date().toISOString().slice(0, 10),
    });
  }

  db[entity].unshift(rec);
  save(db);
  return NextResponse.json(rec, { status: 201 });
}
