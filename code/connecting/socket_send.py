"""Sends the saved scan over a TCP socket, 10 times a second.

Each scan is 360 distances, sent as 360 numbers of 4 bytes each, with
nothing before or after them.

  python3 socket_send.py
"""

import socket
import struct
import time

scan = [float(line) for line in open("scan.txt")]
message = struct.pack("<360f", *scan)

listener = socket.create_server(("127.0.0.1", 9000))
connection, _ = listener.accept()
try:
    for count in range(20):
        connection.sendall(message)
        time.sleep(0.1)
except (BrokenPipeError, ConnectionResetError):
    print("The receiver is gone.")
connection.close()
