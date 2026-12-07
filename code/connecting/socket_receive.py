"""Reads scans from socket_send.py and prints what each read returned.

  python3 socket_receive.py            reads as soon as bytes arrive
  python3 socket_receive.py busy       is busy for 0.25 s between reads
  python3 socket_receive.py whole      busy, and reads one whole scan at a time
  python3 socket_receive.py doubles    reads the numbers as 8 bytes each

Start socket_send.py first, in another terminal.
"""

import socket
import struct
import sys
import time

SCAN_BYTES = 360 * 4

mode = sys.argv[1] if len(sys.argv) > 1 else ""
connection = socket.create_connection(("127.0.0.1", 9000))


def read_whole_scan() -> bytes:
    data = b""
    while len(data) < SCAN_BYTES:
        data += connection.recv(SCAN_BYTES - len(data))
    return data


for count in range(6):
    data = read_whole_scan() if mode == "whole" else connection.recv(4096)
    if mode == "doubles":
        numbers = struct.unpack(f"<{len(data) // 8}d", data)
    else:
        numbers = struct.unpack(f"<{len(data) // 4}f", data[: len(data) // 4 * 4])
    print(f"{len(data)} bytes, {len(numbers)} numbers, first three: " + ", ".join(f"{n:.3g}" for n in numbers[:3]))
    if mode in ("busy", "whole"):
        time.sleep(0.25)
