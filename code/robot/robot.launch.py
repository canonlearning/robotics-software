"""Starts the whole robot: the simulator and the navigation services.

Run it with:  ros2 launch robot/robot.launch.py
"""

from pathlib import Path

from launch import LaunchDescription
from launch.actions import ExecuteProcess
from launch_ros.actions import Node

HERE = Path(__file__).parent
SETTINGS = str(HERE / "nav2.yaml")


def nav2(package, executable):
    return Node(package=package, executable=executable, parameters=[SETTINGS], output="screen")


def generate_launch_description():
    return LaunchDescription([
        ExecuteProcess(cmd=["python3", str(HERE / "sim.py")], output="screen"),
        nav2("nav2_map_server", "map_server"),
        nav2("nav2_amcl", "amcl"),
        nav2("nav2_planner", "planner_server"),
        nav2("nav2_controller", "controller_server"),
        nav2("nav2_behaviors", "behavior_server"),
        nav2("nav2_bt_navigator", "bt_navigator"),
        Node(
            package="nav2_lifecycle_manager",
            executable="lifecycle_manager",
            name="lifecycle_manager",
            parameters=[SETTINGS],
            output="screen",
        ),
    ])
