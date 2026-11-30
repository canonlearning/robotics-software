"""Sends the robot to a point on the map and waits until it arrives.

Run it with:  python3 robot/goal.py 3.8 0.0
The point is in meters from where the robot started.
"""

import sys

import rclpy
from nav2_msgs.action import NavigateToPose
from rclpy.action import ActionClient
from rclpy.node import Node


def main():
    x, y = float(sys.argv[1]), float(sys.argv[2])

    rclpy.init()
    node = Node("goal")
    navigator = ActionClient(node, NavigateToPose, "navigate_to_pose")
    navigator.wait_for_server()

    goal = NavigateToPose.Goal()
    goal.pose.header.frame_id = "map"
    goal.pose.pose.position.x = x
    goal.pose.pose.position.y = y
    goal.pose.pose.orientation.w = 1.0

    print(f"Driving to ({x}, {y}).")
    accepted = navigator.send_goal_async(goal)
    rclpy.spin_until_future_complete(node, accepted)
    finished = accepted.result().get_result_async()
    rclpy.spin_until_future_complete(node, finished)
    print("Arrived." if finished.result().status == 4 else "Did not arrive.")


if __name__ == "__main__":
    main()
