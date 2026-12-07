"""Saves one lidar scan from the running simulator to scan.txt, one
distance per line, so the other programs here have a real scan to send."""

import rclpy
from rclpy.qos import qos_profile_sensor_data
from sensor_msgs.msg import LaserScan
from rclpy.serialization import serialize_message

rclpy.init()
node = rclpy.create_node("save_scan")
scans = []
node.create_subscription(LaserScan, "/scan", scans.append, qos_profile_sensor_data)
while not scans:
    rclpy.spin_once(node)
scan = scans[0]
with open("scan.txt", "w") as file:
    for distance in scan.ranges:
        file.write(f"{distance:.3f}\n")
print(len(scan.ranges), "distances, and", len(serialize_message(scan)), "bytes as a ROS 2 message")
print("first five:", [round(d, 3) for d in scan.ranges[:5]])
