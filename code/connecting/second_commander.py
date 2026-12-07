"""A second program that publishes on /cmd_vel: a speed of zero, 20 times
a second. The controller is publishing there too.

  python3 second_commander.py
"""

import rclpy
from geometry_msgs.msg import Twist
from rclpy.executors import ExternalShutdownException

rclpy.init()
node = rclpy.create_node("second_commander")
publisher = node.create_publisher(Twist, "/cmd_vel", 10)
node.create_timer(0.05, lambda: publisher.publish(Twist()))
try:
    rclpy.spin(node)
except (KeyboardInterrupt, ExternalShutdownException):
    pass
