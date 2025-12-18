import pathlib
import subprocess
import threading
from typing import Tuple

from langchain_core.tools import tool

# Base directory for all generated projects
GENERATED_PROJECTS_BASE = pathlib.Path.cwd() / "generated_projects"

# Thread-local storage for dynamic project root
_local = threading.local()

def get_project_root() -> pathlib.Path:
    """Get the current project root. Falls back to a default if not set."""
    return getattr(_local, 'project_root', GENERATED_PROJECTS_BASE / "default")

def set_project_root(path: pathlib.Path):
    """Set the project root for the current thread/generation."""
    _local.project_root = path
    path.mkdir(parents=True, exist_ok=True)


def safe_path_for_project(path: str) -> pathlib.Path:
    # Normalize path: strip leading slashes/backslashes to prevent absolute path interpretation
    normalized_path = path.lstrip("/\\")
    # Also remove any drive letter prefix (e.g., "C:")
    if len(normalized_path) > 1 and normalized_path[1] == ':':
        normalized_path = normalized_path[2:].lstrip("/\\")
    
    project_root = get_project_root()
    p = (project_root / normalized_path).resolve()
    project_root_resolved = project_root.resolve()
    
    # Check if the resolved path is within project_root
    try:
        p.relative_to(project_root_resolved)
    except ValueError:
        raise ValueError(f"Attempt to write outside project root: {path} -> {p}")
    
    return p


@tool
def write_file(path: str, content: str) -> str:
    """Writes content to a file at the specified path within the project root."""
    p = safe_path_for_project(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        f.write(content)
    return f"WROTE:{p}"


@tool
def read_file(path: str) -> str:
    """Reads content from a file at the specified path within the project root."""
    p = safe_path_for_project(path)
    if not p.exists():
        return ""
    with open(p, "r", encoding="utf-8") as f:
        return f.read()


@tool
def get_current_directory() -> str:
    """Returns the current working directory."""
    return str(get_project_root())


@tool
def list_files(directory: str = ".") -> str:
    """Lists all files in the specified directory within the project root."""
    p = safe_path_for_project(directory)
    if not p.is_dir():
        return f"ERROR: {p} is not a directory"
    project_root = get_project_root()
    files = [str(f.relative_to(project_root)) for f in p.glob("**/*") if f.is_file()]
    return "\n".join(files) if files else "No files found."

@tool
def run_cmd(cmd: str, cwd: str = None, timeout: int = 30) -> Tuple[int, str, str]:
    """Runs a shell command in the specified directory and returns the result."""
    cwd_dir = safe_path_for_project(cwd) if cwd else get_project_root()
    res = subprocess.run(cmd, shell=True, cwd=str(cwd_dir), capture_output=True, text=True, timeout=timeout)
    return res.returncode, res.stdout, res.stderr


def init_project_root():
    project_root = get_project_root()
    project_root.mkdir(parents=True, exist_ok=True)
    return str(project_root)
