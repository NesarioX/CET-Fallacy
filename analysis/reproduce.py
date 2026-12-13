"""Reproduce the public overview from per-administration totals."""
import argparse
import csv
from collections import defaultdict
from fractions import Fraction
from pathlib import Path

ANALYSIS = Path(__file__).resolve().parent
LEVELS = {"cet4": "四级", "cet6": "六级"}
TOPICS = {
    "listening": "听力",
    "matching": "段落匹配",
    "reading": "仔细阅读",
    "cloze": "选词填空",
}

def summarize(path):
    groups = defaultdict(list)
    seen = set()
    with path.open(encoding="utf-8", newline="") as file:
        for row in csv.DictReader(file):
            level, topic, session = (row[k] for k in ("level", "topic", "session"))
            key = level, topic, session
            count = int(row["items"])
            hits = Fraction(row["hit_credit"])
            baseline = Fraction(row["random_credit"])
            if key in seen or level not in LEVELS or topic not in TOPICS:
                raise ValueError(f"Invalid or duplicate record: {key}")
            if count <= 0 or not (0 <= hits <= count and 0 <= baseline <= count):
                raise ValueError(f"Invalid totals: {key}")
            seen.add(key)
            groups[level, topic].append((session, count, hits, baseline))

    results = {}
    for level, level_name in LEVELS.items():
        for topic, topic_name in TOPICS.items():
            sessions, counts, hits, baseline = zip(*groups[level, topic])
            count = sum(counts)
            rate = sum(hits) / count
            random_rate = sum(baseline) / count
            results[level_name, topic_name] = {
                "本次分析题数": str(count),
                "开始年月": min(sessions),
                "结束年月": max(sessions),
                "每100题约答对": str(round(rate * 100)),
                "每100题约答错": str(100 - round(rate * 100)),
                "随机选每100题约答对": str(round(random_rate * 100)),
                "方法命中率": format(float(rate), ".2%"),
                "随机期望": format(float(random_rate), ".2%"),
            }
    return results

def verify(results, path):
    with path.open(encoding="utf-8-sig", newline="") as file:
        rows = list(csv.DictReader(file))
    keys = {(row["级别"], row["题型"]) for row in rows}
    if keys != results.keys() or len(rows) != len(results):
        raise SystemExit("网站汇总表的题型或级别与计算结果不一致")
    for row in rows:
        key = row["级别"], row["题型"]
        for field, result in results[key].items():
            if result != row[field]:
                raise SystemExit(f"{key} {field} 计算值 {result}，网站值 {row[field]}")
    print(f"通过 · {len(rows)} 组结果，{sum(map(len, results.values()))} 个字段与网站 CSV 一致")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="compare with the published CSV")
    args = parser.parse_args()
    results = summarize(ANALYSIS / "session_totals.csv")
    for (level, topic), row in results.items():
        print(level, topic, row["本次分析题数"], row["方法命中率"], row["随机期望"], sep="\t")
    if args.check:
        verify(results, ANALYSIS.parent / "docs" / "overview.csv")

if __name__ == "__main__":
    main()
