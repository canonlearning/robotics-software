"""The simulator service: runs the robot and its room in MuJoCo.

It stands in for the robot's hardware. It takes a speed command and gives
back what the real robot's drivers would give:

  in   /cmd_vel   the speed to drive at (forward and turning)
  out  /scan      the lidar: 360 distances, 10 times a second
  out  /odom      where the wheels say the robot is, 50 times a second
  out  /tf        the same pose as a transform (odom -> base_footprint)
  out  /clock     the simulator's time, which every other service runs on
  out  /true_pose where the robot really is, which only a simulator knows

Run it with:  python3 sim.py

The wheels stop when no speed command has come for 0.5 s. To change that
time (here to 1000 s, so that they never stop):

  python3 sim.py --ros-args -p command_timeout:=1000.0
"""

import math
from pathlib import Path

import mujoco
import numpy as np
import rclpy
from geometry_msgs.msg import PoseStamped, TransformStamped, Twist
from nav_msgs.msg import Odometry
from rclpy.node import Node
from rclpy.qos import qos_profile_sensor_data
from rosgraph_msgs.msg import Clock
from sensor_msgs.msg import LaserScan
from tf2_ros import StaticTransformBroadcaster, TransformBroadcaster

WHEEL_RADIUS = 0.033  # meters
WHEEL_SEPARATION = 0.160  # meters

PHYSICS_STEP = 0.002  # seconds, set in room.xml
STEPS_PER_TICK = 10  # one tick of this node is 0.02 s of simulated time
TICKS_PER_SCAN = 5  # so the lidar runs at 10 scans a second

LIDAR_RAYS = 360
LIDAR_MIN = 0.12  # meters
LIDAR_MAX = 3.5  # meters
LIDAR_NOISE = 0.01  # meters, standard deviation

COMMAND_TIMEOUT = 0.5  # seconds without a command before the robot stops


class Sim(Node):
    def __init__(self):
        super().__init__("sim")
        self.model = mujoco.MjModel.from_xml_path(str(Path(__file__).with_name("room.xml")))
        self.data = mujoco.MjData(self.model)
        mujoco.mj_forward(self.model, self.data)

        self.robot_body = self.model.body("robot").id
        self.scan_site = self.model.site("scan").id
        self.left_joint = self.model.joint("wheel_left").qposadr[0]
        self.right_joint = self.model.joint("wheel_right").qposadr[0]
        self.random = np.random.default_rng(0)

        # The lidar sees the room (geom group 0) and not the robot (group 1).
        self.lidar_groups = np.array([1, 0, 0, 0, 0, 0], dtype=np.uint8)
        angles = np.arange(LIDAR_RAYS) * (2 * math.pi / LIDAR_RAYS)
        self.ray_directions = np.stack(
            [np.cos(angles), np.sin(angles), np.zeros(LIDAR_RAYS)], axis=1
        )

        # Wheel odometry starts at zero wherever the robot starts.
        self.odom_x = 0.0
        self.odom_y = 0.0
        self.odom_yaw = 0.0
        self.last_left = 0.0
        self.last_right = 0.0

        self.command = Twist()
        self.command_time = 0.0
        self.command_timeout = self.declare_parameter("command_timeout", COMMAND_TIMEOUT).value
        self.ticks = 0

        self.clock_pub = self.create_publisher(Clock, "/clock", 10)
        self.scan_pub = self.create_publisher(LaserScan, "/scan", qos_profile_sensor_data)
        self.odom_pub = self.create_publisher(Odometry, "/odom", 10)
        self.true_pose_pub = self.create_publisher(PoseStamped, "/true_pose", 10)
        self.tf_pub = TransformBroadcaster(self)
        self.static_tf_pub = StaticTransformBroadcaster(self)
        self.create_subscription(Twist, "/cmd_vel", self.on_command, 10)

        self.publish_lidar_mount()
        # A wall clock timer: one tick of simulated time per 0.02 s of real time.
        self.create_timer(PHYSICS_STEP * STEPS_PER_TICK, self.tick)

    def on_command(self, message):
        self.command = message
        self.command_time = self.data.time

    def tick(self):
        self.drive_wheels()
        for _ in range(STEPS_PER_TICK):
            mujoco.mj_step(self.model, self.data)
        self.ticks += 1

        stamp = self.stamp()
        self.clock_pub.publish(Clock(clock=stamp))
        self.update_odometry()
        self.publish_odometry(stamp)
        self.publish_true_pose(stamp)
        if self.ticks % TICKS_PER_SCAN == 0:
            self.publish_scan(stamp)

    def stamp(self):
        seconds = int(self.data.time)
        nanoseconds = int((self.data.time - seconds) * 1e9)
        return rclpy.time.Time(seconds=seconds, nanoseconds=nanoseconds).to_msg()

    def drive_wheels(self):
        """Turn the speed command into a speed for each wheel."""
        forward = self.command.linear.x
        turning = self.command.angular.z
        if self.data.time - self.command_time > self.command_timeout:
            forward = 0.0
            turning = 0.0
        left = (forward - turning * WHEEL_SEPARATION / 2) / WHEEL_RADIUS
        right = (forward + turning * WHEEL_SEPARATION / 2) / WHEEL_RADIUS
        self.data.ctrl[0] = left
        self.data.ctrl[1] = right

    def update_odometry(self):
        """Add up how far each wheel turned since the last tick."""
        left = self.data.qpos[self.left_joint]
        right = self.data.qpos[self.right_joint]
        left_distance = (left - self.last_left) * WHEEL_RADIUS
        right_distance = (right - self.last_right) * WHEEL_RADIUS
        self.last_left = left
        self.last_right = right

        distance = (left_distance + right_distance) / 2
        turn = (right_distance - left_distance) / WHEEL_SEPARATION
        self.odom_x += distance * math.cos(self.odom_yaw + turn / 2)
        self.odom_y += distance * math.sin(self.odom_yaw + turn / 2)
        self.odom_yaw += turn

        seconds = PHYSICS_STEP * STEPS_PER_TICK
        self.odom_forward_speed = distance / seconds
        self.odom_turning_speed = turn / seconds

    def publish_odometry(self, stamp):
        odom = Odometry()
        odom.header.stamp = stamp
        odom.header.frame_id = "odom"
        odom.child_frame_id = "base_footprint"
        odom.pose.pose.position.x = self.odom_x
        odom.pose.pose.position.y = self.odom_y
        odom.pose.pose.orientation.z = math.sin(self.odom_yaw / 2)
        odom.pose.pose.orientation.w = math.cos(self.odom_yaw / 2)
        odom.twist.twist.linear.x = self.odom_forward_speed
        odom.twist.twist.angular.z = self.odom_turning_speed
        self.odom_pub.publish(odom)

        transform = TransformStamped()
        transform.header = odom.header
        transform.child_frame_id = "base_footprint"
        transform.transform.translation.x = self.odom_x
        transform.transform.translation.y = self.odom_y
        transform.transform.rotation = odom.pose.pose.orientation
        self.tf_pub.sendTransform(transform)

    def publish_true_pose(self, stamp):
        position = self.data.xpos[self.robot_body]
        w, x, y, z = self.data.xquat[self.robot_body]
        pose = PoseStamped()
        pose.header.stamp = stamp
        pose.header.frame_id = "world"
        pose.pose.position.x = float(position[0])
        pose.pose.position.y = float(position[1])
        pose.pose.orientation.w = float(w)
        pose.pose.orientation.x = float(x)
        pose.pose.orientation.y = float(y)
        pose.pose.orientation.z = float(z)
        self.true_pose_pub.publish(pose)

    def publish_scan(self, stamp):
        """Cast one ray per degree from the lidar and report each distance."""
        origin = self.data.site_xpos[self.scan_site]
        rotation = self.data.site_xmat[self.scan_site].reshape(3, 3)
        hit_geom = np.zeros(1, dtype=np.int32)

        ranges = []
        for direction in self.ray_directions:
            distance = mujoco.mj_ray(
                self.model, self.data, origin, rotation @ direction,
                self.lidar_groups, 1, self.robot_body, hit_geom,
            )
            if distance < 0 or distance > LIDAR_MAX or distance < LIDAR_MIN:
                ranges.append(math.inf)
            else:
                ranges.append(distance + self.random.normal(0, LIDAR_NOISE))

        scan = LaserScan()
        scan.header.stamp = stamp
        scan.header.frame_id = "base_scan"
        scan.angle_min = 0.0
        scan.angle_max = 2 * math.pi * (LIDAR_RAYS - 1) / LIDAR_RAYS
        scan.angle_increment = 2 * math.pi / LIDAR_RAYS
        scan.scan_time = PHYSICS_STEP * STEPS_PER_TICK * TICKS_PER_SCAN
        scan.range_min = LIDAR_MIN
        scan.range_max = LIDAR_MAX
        scan.ranges = ranges
        self.scan_pub.publish(scan)

    def publish_lidar_mount(self):
        """Where the lidar sits on the robot. It never changes."""
        mount = TransformStamped()
        mount.header.frame_id = "base_footprint"
        mount.child_frame_id = "base_scan"
        mount.transform.translation.x = -0.032
        mount.transform.translation.z = 0.172
        mount.transform.rotation.w = 1.0
        self.static_tf_pub.sendTransform(mount)


def main():
    rclpy.init()
    rclpy.spin(Sim())


if __name__ == "__main__":
    main()
