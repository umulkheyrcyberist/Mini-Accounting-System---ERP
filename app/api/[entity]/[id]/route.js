import { NextResponse } from "next/server";
import { load, save } from "../../../../lib/db";

export const dynamic = "force-dynamic";

const fail = (error, status = 404) => NextResponse.json({ error }, { status });

export async function PATCH(req, { params }) {
  const patch = await req.json();
  const db = load();
  const list = db[params.entity];
  const i = Array.isArray(list) ? list.findIndex((x) => x.id === params.id) : -1;
  if (i < 0) return fail("Not found");
  list[i] = { ...list[i], ...patch, id: params.id };
  save(db);
  return NextResponse.json(list[i]);
}

export async function DELETE(_req, { params }) {
  if (params.entity === "invoices") return fail("Invoices cannot be deleted.", 405);
  const db = load();
  if (!Array.isArray(db[params.entity])) return fail("Not found");
  db[params.entity] = db[params.entity].filter((x) => x.id !== params.id);
  save(db);
  return NextResponse.json({ ok: true });
}
