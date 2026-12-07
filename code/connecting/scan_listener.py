"""Reads /scan_test and prints how old each scan is when it is used.

  python3 scan_listener.py reliable 10       keep the last 10, resend lost ones
  python3 scan_listener.py best_effort 1     keep only the newest
  python3 scan_listener.py reliable all      keep every one

It takes 0.25 s to use a scan, which stands in for a slow service. Add
"fast" at the end for one that takes no time.
"""

import sys
import time

import rclpy
from rclpy.qos import HistoryPolicy, QoSProfile, ReliabilityPolicy
from rclpy.time import Time
from sensor_msgs.msg import LaserScan

reliability, depth = sys.argv[1], sys.argv[2]
work = 0.0 if "fast" in sys.argv else 0.25
qos = QoSProfile(
    depth=1 if depth == "all" else int(depth),
    history=HistoryPolicy.KEEP_ALL if depth == "all" else HistoryPolicy.KEEP_LAST,
    reliability=ReliabilityPolicy.RELIABLE if reliability == "reliable" else ReliabilityPolicy.BEST_EFFORT,
)

rclpy.init()
node = rclpy.create_node("scan_listener")
start = time.time()
used = 0


def on_scan(scan: LaserScan) -> None:
    global used
    age = (node.get_clock().now() - Time.from_msg(scan.header.stamp)).nanoseconds / 1e9
    used += 1
    print(f"{time.time() - start:5.1f} s   scan {used:3}   {age:5.2f} s old", flush=True)
    time.sleep(work)


node.create_subscription(LaserScan, "/scan_test", on_scan, qos)
while time.time() - start < 12:
    rclpy.spin_once(node, timeout_sec=0.1)
print(f"used {used} scans in 12 s")
