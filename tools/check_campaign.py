"""Check the first BioVibe campaign and its self-contained offline reader."""
import argparse
import json
from pathlib import Path

BASE = Path(__file__).resolve().parents[1] / "campaigns" / "01"
SOURCE = BASE / "Biotech-Founder-Content.json"
READER = BASE / "Biotech-Founder-Campaign.html"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def validate(data):
    nodes = data["milestones"]
    ids = {m["id"] for m in nodes}
    jobs = {j["id"] for m in nodes for j in m["jobs"]}
    require(len(nodes) == len(ids) == 34 and len(jobs) == 68, "Check milestone and job IDs")
    require(len(data["stages"]) == 10, "Expected 10 stages")
    workers = {w["name"] for w in data["workers"]}
    incidents = {r["id"] for r in data["incidentRules"]} | {"None"}
    done = set()
    for node in nodes:
        key = node["id"]
        require(set(node["requires"]) <= done, f"Missing or circular prerequisite for {key}")
        done.add(key)
        require(len(node["jobs"]) == 2, f"Expected two jobs at {key}")
        require(set(node["options"]) == {"A", "B"}, f"Missing strategy at {key}")
        for option in node["options"].values():
            require(option["job"] in jobs, f"Unknown downstream job at {key}")
        for job in node["jobs"]:
            require(set(job["results"]) == {"A", "B"} and all(job["results"].values()), job["id"])
            routes = job["routes"]
            require(len(routes) == 3 and {r["tier"] for r in routes} == {"Lean", "Standard", "Priority"}, job["id"])
            for route in routes:
                require(route["worker"] in workers and route["incident"] in incidents, job["id"])
                require(route["seconds"] > 0 and route["baseUSD"] >= 0, job["id"])
        quiz = node["interpret"]
        require(0 <= quiz["correctIndex"] < len(quiz["answers"]), f"Invalid answer at {key}")
    by_id = {m["id"]: m for m in nodes}
    for key in ["4.1", "5.1"]:
        require(by_id[key]["requires"] == ["3.3"], "Both tracks open after nomination")
    require(set(by_id["6.1"]["requires"]) == {"4.3", "5.3"}, "Submission requires both tracks")
    for number, stage in enumerate(data["stages"], 1):
        block = [j for m in nodes if m["stage"] == number for j in m["jobs"]]
        for tier, field in [("Lean", "leanSeconds"), ("Priority", "fastSeconds")]:
            total = sum(r["seconds"] for j in block for r in j["routes"] if r["tier"] == tier)
            require(total == int(stage[field]), f"Stage {number} {tier} duration")
    for case in data["boardCases"]:
        require(case["milestone"] in ids and 0 <= case["correctIndex"] < len(case["options"]), case["title"])
    for hold in data["reviewHolds"]:
        require(hold["milestone"] in ids, hold["title"])
    for group in ["wildcards", "events", "incidentRules"]:
        require(len({x["id"] for x in data[group]}) == len(data[group]), f"Duplicate ID in {group}")
    for odds in data["probabilities"]:
        require(sum(int(odds[k]) for k in ("joke", "useful", "golden")) == 100, odds["tier"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sync-reader", action="store_true", help="Refresh only the embedded JSON")
    args = parser.parse_args()
    data = json.loads(SOURCE.read_text(encoding="utf-8"))
    validate(data)
    html = READER.read_text(encoding="utf-8")
    marker = "const D="
    require(html.count(marker) == 1, "Reader data marker missing or ambiguous")
    prefix, payload = html.split(marker, 1)
    embedded, end = json.JSONDecoder().raw_decode(payload)
    suffix = payload[end:]
    require(data["templateResolver"] in suffix, "Update the reviewed resolver function in the HTML first")
    if args.sync_reader:
        encoded = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
        html = prefix + marker + encoded + suffix
        READER.write_text(html, encoding="utf-8")
        embedded = json.JSONDecoder().raw_decode(html.split(marker, 1)[1])[0]
    require(embedded == data, "Reader data differs. Review JSON and run with --sync-reader.")
    print("Campaign 01 verified. Milestones, job routes, timers, answer keys and embedded content agree.")


if __name__ == "__main__":
    main()
