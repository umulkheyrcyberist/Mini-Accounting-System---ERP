"use client";
import { useCallback, useEffect, useMemo, useState } from "react";

const money = (n) => "$" + Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const today = () => new Date().toISOString().slice(0, 10);

async function api(url, method = "GET", body) {
  const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || "Something went wrong");
  return j;
}

const field = "w-full rounded-sm border border-white/10 bg-abyss/70 px-3 py-2 text-ice placeholder:text-mist focus:border-azure focus:outline-none";
const btn = "rounded-sm bg-azure px-4 py-2 font-semibold text-abyss hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ice";
const link = "text-mist hover:text-ice";

const SCHEMA = {
  customers: { fields: [["name", "Name", "text"], ["email", "Email", "email"], ["phone", "Phone", "text"]] },
  products: { fields: [["name", "Product", "text"], ["price", "Unit price", "number"], ["stock", "In stock", "number"]] },
  expenses: { fields: [["category", "Category", "text"], ["amount", "Amount", "number"], ["date", "Date", "date"]] },
};
const NAV = [["dashboard", "Dashboard"], ["invoices", "Invoices"], ["customers", "Customers"], ["products", "Inventory"], ["expenses", "Expenses"]];
const cell = (k, v) => (k === "price" || k === "amount" ? money(v) : v);

const Stat = ({ label, value, warn }) => (
  <div className="border-l border-azure/40 pl-4">
    <p className="text-mist">{label}</p>
    <p className={`font-display text-3xl ${warn ? "text-warn" : ""}`}>{value}</p>
  </div>
);

const Pill = ({ status }) => (
  <span className={`rounded-full px-2 py-0.5 text-sm ${status === "paid" ? "bg-azure/15 text-azure" : "bg-warn/15 text-warn"}`}>
    {status === "paid" ? "Paid" : "Unpaid"}
  </span>
);

function Dashboard({ d }) {
  const paid = d.invoices.filter((i) => i.status === "paid").reduce((s, i) => s + i.total, 0);
  const owed = d.invoices.filter((i) => i.status !== "paid").reduce((s, i) => s + i.total, 0);
  const spent = d.expenses.reduce((s, e) => s + e.amount, 0);
  const low = d.products.filter((p) => p.stock <= 10);
  const line = useMemo(() => {
    let t = 0;
    const a = [0, ...[...d.invoices].reverse().map((i) => (t += i.total))];
    const max = Math.max(...a, 1);
    return a.map((v, i) => `${(i / Math.max(a.length - 1, 1)) * 400},${75 - (v / max) * 65}`).join(" ");
  }, [d.invoices]);

  return (
    <>
      <section className="border-y-[18px] border-black">
        <div className="rise relative overflow-hidden bg-steel px-6 py-10 md:px-12 md:py-14">
          <div className="absolute inset-0 bg-[radial-gradient(60%_100%_at_80%_0%,rgba(79,140,255,.4),transparent_70%)]" />
          <svg viewBox="0 0 400 80" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-24 w-full opacity-70" aria-hidden="true">
            <polyline points={line} fill="none" stroke="#4f8cff" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="relative">
            <p className="text-mist">Net profit (paid invoices minus expenses)</p>
            <p className="font-display text-6xl md:text-8xl">{money(paid - spent)}</p>
          </div>
        </div>
      </section>

      <section className="mt-8 grid gap-6 sm:grid-cols-4">
        <Stat label="Paid revenue" value={money(paid)} />
        <Stat label="Waiting for payment" value={money(owed)} />
        <Stat label="Expenses" value={money(spent)} />
        <Stat label="Low stock items" value={low.length} warn={low.length > 0} />
      </section>

      <section className="mt-10 grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="mb-2 font-display text-xl">Recent invoices</h2>
          {d.invoices.length === 0 && <p className="text-mist">No invoices yet. Create your first one in Invoices.</p>}
          {d.invoices.slice(0, 5).map((i) => (
            <div key={i.id} className="flex justify-between border-t border-white/10 py-2">
              <span>{i.number} · {i.customer}</span><span>{money(i.total)}</span>
            </div>
          ))}
        </div>
        <div>
          <h2 className="mb-2 font-display text-xl">Running low</h2>
          {low.length === 0 && <p className="text-mist">All products are well stocked.</p>}
          {low.map((p) => (
            <div key={p.id} className="flex justify-between border-t border-white/10 py-2">
              <span>{p.name}</span><span className="text-warn">{p.stock} left</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function Invoices({ d, act }) {
  const submit = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    act(() => api("/api/invoices", "POST", { customerId: f.get("c"), productId: f.get("p"), qty: +f.get("q") }));
    e.currentTarget.reset();
  };
  return (
    <>
      <h2 className="mb-4 font-display text-3xl">Invoices</h2>
      <form onSubmit={submit} className="mb-8 grid gap-3 sm:grid-cols-4">
        <select name="c" required className={field}>{d.customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select name="p" required className={field}>{d.products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.stock} in stock)</option>)}</select>
        <input name="q" type="number" min="1" defaultValue={1} required className={field} aria-label="Quantity" />
        <button className={btn}>Create invoice</button>
      </form>
      {d.invoices.map((i) => (
        <div key={i.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 py-3">
          <span>{i.number} · {i.customer} · {i.qty} × {i.product} <span className="text-mist">{i.date}</span></span>
          <span className="flex items-center gap-4">
            <Pill status={i.status} />
            <span className="font-display text-lg">{money(i.total)}</span>
            {i.status !== "paid" && <button className={link} onClick={() => act(() => api("/api/invoices/" + i.id, "PATCH", { status: "paid" }))}>Mark as paid</button>}
          </span>
        </div>
      ))}
    </>
  );
}

function Crud({ name, rows, act }) {
  const { fields } = SCHEMA[name];
  const title = NAV.find((n) => n[0] === name)[1];
  const submit = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = Object.fromEntries(fields.map(([k, , t]) => [k, t === "number" ? +f.get(k) : f.get(k)]));
    act(() => api("/api/" + name, "POST", body));
    e.currentTarget.reset();
  };
  return (
    <>
      <h2 className="mb-4 font-display text-3xl">{title}</h2>
      <form onSubmit={submit} className="mb-8 grid gap-3 sm:grid-cols-4">
        {fields.map(([k, l, t]) => (
          <input key={k} name={k} type={t} required={k !== "phone"} step={t === "number" ? "0.01" : undefined} min={t === "number" ? "0" : undefined}
            defaultValue={t === "date" ? today() : undefined} placeholder={l} aria-label={l} className={field} />
        ))}
        <button className={btn}>Add</button>
      </form>
      <table className="w-full text-left">
        <thead className="text-mist"><tr>{fields.map(([k, l]) => <th key={k} className="py-2 font-normal">{l}</th>)}<th /></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-white/10">
              {fields.map(([k]) => <td key={k} className="py-3">{cell(k, r[k])}</td>)}
              <td className="text-right"><button className={link} onClick={() => act(() => api(`/api/${name}/${r.id}`, "DELETE"))}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

export default function App() {
  const [d, setD] = useState({ customers: [], products: [], invoices: [], expenses: [] });
  const [view, setView] = useState("dashboard");
  const [err, setErr] = useState("");

  const refresh = useCallback(async () => {
    try {
      const [customers, products, invoices, expenses] = await Promise.all(["customers", "products", "invoices", "expenses"].map((e) => api("/api/" + e)));
      setD({ customers, products, invoices, expenses });
    } catch (e) {
      setErr(e.message);
    }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  const act = async (fn) => {
    try { setErr(""); await fn(); await refresh(); } catch (e) { setErr(e.message); }
  };

  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-white/10 p-4 md:w-56 md:border-b-0 md:border-r">
        <h1 className="mb-4 font-display text-2xl">Meridian</h1>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {NAV.map(([k, l]) => (
            <button key={k} onClick={() => setView(k)} aria-current={view === k}
              className={`whitespace-nowrap rounded-sm px-3 py-2 text-left ${view === k ? "bg-azure/15 text-ice" : "text-mist hover:text-ice"}`}>{l}</button>
          ))}
        </nav>
      </aside>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        {err && <p role="alert" className="mb-4 border-l-2 border-warn bg-warn/10 px-3 py-2 text-warn">{err}</p>}
        {view === "dashboard" && <Dashboard d={d} />}
        {view === "invoices" && <Invoices d={d} act={act} />}
        {SCHEMA[view] && <Crud key={view} name={view} rows={d[view]} act={act} />}
      </main>
    </div>
  );
}
