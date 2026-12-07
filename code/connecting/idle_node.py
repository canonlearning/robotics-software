"""A ROS 2 node that sends no data: it has one publisher and one
subscription and then waits. It is for counting the packets that programs
exchange only to find each other.

  python3 idle_node.py 3        the third of several
"""

import sys

import rclpy
from rclpy.executors import ExternalShutdownException
from std_msgs.msg import String

number = sys.argv[1]
rclpy.init()
node = rclpy.create_node(f"idle_{number}")
node.create_publisher(String, f"/out_{number}", 10)
node.create_subscription(String, "/shared", lambda message: None, 10)
try:
    rclpy.spin(node)
except (KeyboardInterrupt, ExternalShutdownException):
    pass
