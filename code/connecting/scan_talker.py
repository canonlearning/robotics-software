"""Publishes the saved scan on /scan_test 10 times a second, as a ROS 2
node, with the time it was sent.

  python3 scan_talker.py               best effort, as a sensor is
  python3 scan_talker.py reliable
"""

import sys

import rclpy
from rclpy.executors import ExternalShutdownException
from rclpy.qos import QoSProfile, ReliabilityPolicy
from sensor_msgs.msg import LaserScan

reliable = "reliable" in sys.argv
qos = QoSProfile(depth=10, reliability=ReliabilityPolicy.RELIABLE if reliable else ReliabilityPolicy.BEST_EFFORT)

rclpy.init()
node = rclpy.create_node("scan_talker")
publisher = node.create_publisher(LaserScan, "/scan_test", qos)
ranges = [float(line) for line in open("scan.txt")]


def publish() -> None:
    scan = LaserScan(ranges=ranges)
    scan.header.stamp = node.get_clock().now().to_msg()
    publisher.publish(scan)


node.create_timer(0.1, publish)
try:
    rclpy.spin(node)
except (KeyboardInterrupt, ExternalShutdownException):
    pass
