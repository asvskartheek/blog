"""Run the four checks against a disposable export of the public commit.
Usage: python3 replay.py path/to/asvs-tasks
Requires Python 3.10–3.13, venv, git, sh and PyYAML 6.0.2 on Linux or macOS.
Review the pinned code first. Onboarding downloads PyYAML into a fresh venv.
"""
import hashlib
import io
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import zipfile

REV = "e2a35c7e3474476c0e6e5f0f0603801f9aa8c7ed"

def run(*args, cwd, code=0):
    result = subprocess.run(args, cwd=cwd, stdout=subprocess.PIPE)
    if result.returncode != code:
        raise RuntimeError(result.stdout.decode())
    return result.stdout

def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()

def replay(repo, tmp):
    archive = run("git", "archive", "--format=zip", REV, "pack.py", "runtime", "summarize", cwd=repo)
    with zipfile.ZipFile(io.BytesIO(archive)) as tree:
        tree.extractall(tmp)
    package = tmp / "summarize.zip"
    sha = run(sys.executable, "pack.py", "summarize", cwd=tmp).decode().strip()
    assert sha == digest(package)
    task = tmp / "handoff"
    with zipfile.ZipFile(package) as files:
        files.extractall(task)
    onboard = json.loads(run("sh", "task", "onboard", cwd=task))
    assert onboard["status"] == "ready" and not (task/"runs").exists()
    verifier = task / "check_counts.py"
    original = verifier.read_text()
    rows = []
    for i, (expression, expected) in enumerate([
        ("len(text.splitlines())", "passed"),
        ("len(text.splitlines())", "reused"),
        ('text.count("\\n")', "check_failed"),
        ("len(text.splitlines(keepends=True))", "rechecked")
    ]):
        if i >= 2:
            verifier.write_text(original.replace("len(text.splitlines())", expression))
        code = 3 if i == 2 else 0
        response = json.loads(run("sh", "task", "run", "example.json", cwd=task, code=code))
        event, = response["events"]
        assert event["status"] == expected
        root, = (task / "runs").iterdir()
        file = root / "counts.json"
        state = json.loads((root / "state.json").read_text())["count"]
        log = json.loads((root/"events.jsonl").read_text().splitlines()[-1])
        assert log.pop("time") and log == event
        if i == 0:
            saved = state.copy()
            stamp = (file.stat().st_ino, file.stat().st_mtime_ns)
        assert (file.stat().st_ino, file.stat().st_mtime_ns) == stamp
        assert state["identity"] == saved["identity"]
        assert state["sha256"] == saved["sha256"] == digest(file)
        if i < 3:
            assert state == saved
        if code == 3:
            assert response["status"] == "blocked" and "outputs" not in response
            assert state["verifier"] != digest(verifier)
        else:
            assert response["status"] == "passed" and Path(response["outputs"]["count"]) == file
            assert state["verifier"] == digest(verifier)
        rows.append(dict(expression=expression, check=digest(verifier), saved_check=state["verifier"],
                         event=expected, status=response["status"], exit=code,
                         returned="outputs" in response, detail=event.get("reason", event.get("evidence"))))
    assert len({r["check"] for r in rows}) == 3
    return dict(commit=REV, package=sha, request=json.loads((task/"example.json").read_text()),
                output=json.loads(file.read_text()), bytes=file.stat().st_size,
                sha256=digest(file), runs=rows)

if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as folder:
        print(json.dumps(replay(Path(sys.argv[1]).resolve(), Path(folder).resolve()), indent=2))
