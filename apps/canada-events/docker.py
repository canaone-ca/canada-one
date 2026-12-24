"""Run Docker Compose on the local loopback interface only."""
import argparse
import ipaddress
import os
import socket
import subprocess
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("command", choices=["up", "down"])
args = parser.parse_args()
address = socket.gethostbyname("localhost")
if not ipaddress.ip_address(address).is_loopback:
    raise SystemExit("Expected a loopback address")
command = ["up", "-d", "--build"] if args.command == "up" else ["down"]
subprocess.run(["docker", "compose", *command], cwd=Path(__file__).parent,
               env=dict(os.environ, BIND_ADDRESS=address), check=True)
