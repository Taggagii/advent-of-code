from argparse import ArgumentParser
from pathlib import Path
from runpy import run_path

parser = ArgumentParser()
parser.add_argument("--part", type=int, choices=(1, 2))
args = parser.parse_args()

directory = Path(__file__).parent
if args.part != 2:
    run_path(directory / "partOne.py")
if args.part != 1:
    run_path(directory / "partTwo.py")
