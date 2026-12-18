import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "data", "db.json");

const seed = {
  customers: [
    { id: "c1", name: "Dalmar Trading", email: "accounts@dalmar.example", phone: "+252 63 000 0001" },
    { id: "c2", name: "Sahan Pharmacy", email: "hello@sahan.example", phone: "+252 63 000 0002" },
  ],
  products: [
    { id: "p1", name: "Rice 25kg", price: 22, stock: 40 },
    { id: "p2", name: "Cooking oil 5L", price: 9, stock: 6 },
    { id: "p3", name: "Sugar 1kg", price: 1.2, stock: 120 },
  ],
  invoices: [],
  expenses: [
    { id: "e1", category: "Rent", amount: 400, date: "2026-12-01" },
    { id: "e2", category: "Electricity", amount: 85, date: "2026-12-05" },
  ],
};

export function save(db) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(db, null, 2));
}

export function load() {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch {
    save(seed);
    return structuredClone(seed);
  }
}
