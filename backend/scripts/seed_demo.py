"""Create the demo e-commerce DuckDB database (deterministic, ~2 s).

uv run python scripts/seed_demo.py            # writes data/demo.duckdb
uv run python scripts/seed_demo.py --force    # rebuild from scratch
"""

import argparse
import random
from datetime import date, timedelta
from pathlib import Path

import duckdb

SEED = 19
COUNTRIES = ["UAE", "India", "Germany", "Netherlands", "Ireland", "Luxembourg"]
CATEGORIES = {
    "Stationery": ["Dot-grid notebook", "Fountain pen", "Washi tape set", "Desk planner"],
    "Electronics": ["E-ink tablet", "Wireless earbuds", "USB-C hub", "Mechanical keyboard"],
    "Home": ["Ceramic mug", "Linen throw", "Desk lamp", "Plant pot"],
    "Books": ["SQL cookbook", "Design of everyday things", "Data story guide", "Python primer"],
}
STATUSES = ["delivered"] * 8 + ["shipped", "cancelled", "refunded"]


def build(path: Path) -> None:
    rng = random.Random(SEED)
    con = duckdb.connect(str(path))
    con.execute("""
        CREATE TABLE customers (
            id INTEGER PRIMARY KEY, name VARCHAR, country VARCHAR, signup_date DATE
        );
        CREATE TABLE products (
            id INTEGER PRIMARY KEY, name VARCHAR, category VARCHAR, unit_price DECIMAL(10,2)
        );
        CREATE TABLE orders (
            id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id),
            order_date DATE, status VARCHAR
        );
        CREATE TABLE order_items (
            order_id INTEGER REFERENCES orders(id), product_id INTEGER REFERENCES products(id),
            quantity INTEGER, unit_price DECIMAL(10,2)
        );
    """)

    start = date(2025, 1, 1)
    customers = [
        (i, f"Customer {i:03d}", rng.choice(COUNTRIES), start + timedelta(days=rng.randint(0, 600)))
        for i in range(1, 301)
    ]
    con.executemany("INSERT INTO customers VALUES (?, ?, ?, ?)", customers)

    products, pid = [], 1
    for category, names in CATEGORIES.items():
        for name in names:
            products.append((pid, name, category, round(rng.uniform(4, 320), 2)))
            pid += 1
    con.executemany("INSERT INTO products VALUES (?, ?, ?, ?)", products)

    orders, items = [], []
    for oid in range(1, 2001):
        cust = rng.choice(customers)
        day = cust[3] + timedelta(days=rng.randint(0, 120))
        orders.append((oid, cust[0], day, rng.choice(STATUSES)))
        for prod in rng.sample(products, rng.randint(1, 4)):
            items.append((oid, prod[0], rng.randint(1, 3), prod[3]))
    con.executemany("INSERT INTO orders VALUES (?, ?, ?, ?)", orders)
    con.executemany("INSERT INTO order_items VALUES (?, ?, ?, ?)", items)
    con.close()
    print(
        f"Wrote {path}: {len(customers)} customers, {len(products)} products, "
        f"{len(orders)} orders, {len(items)} order items"
    )


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--path", default="data/demo.duckdb")
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()
    path = Path(args.path)
    if path.exists():
        if not args.force:
            print(f"{path} already exists (use --force to rebuild)")
            return
        path.unlink()
    path.parent.mkdir(parents=True, exist_ok=True)
    build(path)


if __name__ == "__main__":
    main()
