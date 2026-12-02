from pathlib import Path
from runpy import run_path

directory = Path(__file__).parent
run_path(directory / "partOne.py")
run_path(directory / "partTwo.py")
