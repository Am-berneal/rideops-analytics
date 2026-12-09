"""
RideOps Analytics - load cleaned rides into SQLite and run the
business-question queries.

Reads:  ../data/clean_rides.csv
Writes: ../data/rideops.db          (SQLite database, table "rides")
        ../data/query_results.json  (results of all 6 business questions)

Run: python3 build_db.py
"""
import json
import sqlite3
import pandas as pd

DB_PATH = "../data/rideops.db"
SQL_PATH = "../sql/business_questions.sql"
OUT_PATH = "../data/query_results.json"


def load_db():
    df = pd.read_csv("../data/clean_rides.csv")
    con = sqlite3.connect(DB_PATH)
    df.to_sql("rides", con, if_exists="replace", index=False)
    return con


def split_queries(sql_text):
    # each query is preceded by a "-- Qn: <label>" comment line
    blocks = []
    label, lines = None, []
    for line in sql_text.splitlines():
        stripped = line.strip()
        if stripped.startswith("-- Q") and ":" in stripped:
            if label and lines:
                blocks.append((label, "\n".join(lines)))
            label = stripped.lstrip("- ").split(":", 1)[0].strip()
            lines = []
        elif stripped.startswith("--"):
            continue
        else:
            lines.append(line)
    if label and lines:
        blocks.append((label, "\n".join(lines)))
    return blocks


def run_queries(con):
    sql_text = open(SQL_PATH).read()
    results = {}
    for label, query in split_queries(sql_text):
        query = query.strip().rstrip(";")
        if not query:
            continue
        cur = con.execute(query)
        cols = [d[0] for d in cur.description]
        rows = [dict(zip(cols, row)) for row in cur.fetchall()]
        results[label] = rows
    return results


if __name__ == "__main__":
    con = load_db()
    results = run_queries(con)
    with open(OUT_PATH, "w") as f:
        json.dump(results, f, indent=2)
    for label, rows in results.items():
        print(f"{label}: {len(rows)} rows")
    print(f"\nWrote {DB_PATH} and {OUT_PATH}")
