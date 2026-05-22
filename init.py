#!/usr/bin/env python3

import re
from pathlib import Path


def sanitize_project_name(project_name: str) -> str:
    """
    Produces a DNS/Compose-safe project slug:
    - lowercase
    - only letters, digits, and hyphens
    - collapses repeated separators
    """
    normalized = project_name.strip().lower()
    normalized = re.sub(r"[^a-z0-9-]+", "-", normalized)
    normalized = re.sub(r"-+", "-", normalized).strip("-")
    return normalized


def replace_placeholder(project_name: str, root_path: Path) -> None:
    """
    Recursively searches for files in `root_path` and its subdirectories,
    replacing all occurrences of `PLACEHOLDER` with `project_name`.
    Skips the .git directory and the script itself.
    """
    PLACEHOLDER = "{{project_name}}"
    script_path = Path(__file__).resolve()
    git_path = root_path / ".git"

    for item in root_path.rglob("*"):
        if item == git_path or git_path in item.parents:
            continue

        # Skip the script itself
        if item == script_path:
            continue

        if item.is_file():
            try:
                content = item.read_text(encoding="utf-8")

                if PLACEHOLDER in content:
                    new_content = content.replace(PLACEHOLDER, project_name)
                    item.write_text(new_content, encoding="utf-8")

            except Exception as e:
                print(f"Failed replacing placeholder in file {item}: {e}")


def create_dotenv(root_path: Path) -> None:
    """
    Creates a .env file in the .devcontainer directory.
    """
    env_file_path = root_path / ".devcontainer" / ".env"
    try:
        env_file_path.touch()
        print(f"Created .env file at {env_file_path}")
    except Exception as e:
        print(f"Failed to create .env file: {e}")    


def rewrite_readme(project_name: str, root_path: Path) -> None:
    """
    Rewrites README.md so it contains only the project title as an H1.
    """
    readme_path = root_path / "README.md"
    try:
        readme_path.write_text(f"# {project_name}\n", encoding="utf-8")
        print(f"Rewrote README at {readme_path}")
    except Exception as e:
        print(f"Failed to rewrite README: {e}")


if __name__ == "__main__":
    script_path = Path(__file__).resolve()
    root_path = script_path.parent
    inferred_project_name = root_path.name

    if not inferred_project_name:
        print("Error: Could not infer project name from directory.")
        raise SystemExit(1)

    project_name = sanitize_project_name(inferred_project_name)
    if not project_name:
        print("Error: Inferred project name does not contain any valid characters.")
        raise SystemExit(1)

    if project_name != inferred_project_name:
        print(
            "Sanitized project name "
            f"'{inferred_project_name}' -> '{project_name}'"
        )

    replace_placeholder(project_name, root_path)
    create_dotenv(root_path)
    rewrite_readme(project_name, root_path)

    print("Init complete.")

    try:
        script_path.unlink()
        print(f"Deleted init script at {script_path}")
    except Exception as e:
        print(f"Init completed, but failed to delete script: {e}")
