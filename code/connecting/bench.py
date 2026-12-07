"""Measures how long a message takes to get from one program to another.

One program sends a message 10 times a second with the time written into
it, and a second program reads the time when it arrives.

  python3 bench.py receive socket scan
  python3 bench.py send socket scan

The transport is socket, mqtt, zenoh, or ros. The message is scan (1,440
bytes) or image (921,600 bytes, a 640 by 480 color picture). Start the
receiver first. With ros, add "reliable" to both for a reliable topic. MQTT needs its broker running: mosquitto -p 1884
"""

import struct
import sys
import time

role, transport, kind = sys.argv[1:4]
RELIABLE = "reliable" in sys.argv  # for ros: resend what is lost
COUNT = 200
SIZE = {"scan": 1440, "image": 921_600}[kind]
payload = bytes(SIZE)


def stamped() -> bytes:
    return struct.pack("<q", time.time_ns()) + payload


delays = []


def arrived(data: bytes) -> None:
    sent = struct.unpack("<q", bytes(data[:8]))[0]
    delays.append((time.time_ns() - sent) / 1e6)


def report() -> None:
    delays.sort()
    middle = delays[len(delays) // 2]
    slowest = delays[int(len(delays) * 0.99) - 1]
    print(f"{transport:7} {kind:6} {len(delays):4} arrived   median {middle:6.2f} ms   slowest 1 in 100: {slowest:6.2f} ms")


def send_all(send) -> None:
    time.sleep(1.0)  # let the two sides find each other
    for count in range(COUNT):
        send(stamped())
        time.sleep(0.1)


def wait_for_all() -> None:
    last = (-1, time.time())
    while len(delays) < COUNT:
        time.sleep(0.2)
        if len(delays) != last[0]:
            last = (len(delays), time.time())
        elif delays and time.time() - last[1] > 3:
            break  # nothing more is coming


if transport == "socket":
    import socket

    if role == "receive":
        listener = socket.create_server(("127.0.0.1", 9001))
        connection, _ = listener.accept()
        buffer = b""
        while len(delays) < COUNT:
            data = connection.recv(1 << 20)
            if not data:
                break
            buffer += data
            while len(buffer) >= SIZE + 8:
                arrived(buffer[: SIZE + 8])
                buffer = buffer[SIZE + 8 :]
    else:
        connection = socket.create_connection(("127.0.0.1", 9001))
        send_all(connection.sendall)

elif transport == "mqtt":
    import paho.mqtt.client as mqtt

    client = mqtt.Client()
    client.connect("127.0.0.1", 1884)
    if role == "receive":
        client.on_message = lambda client, userdata, message: arrived(message.payload)
        client.subscribe("scan")
        client.loop_start()
        wait_for_all()
    else:
        client.loop_start()
        send_all(lambda data: client.publish("scan", data))

elif transport == "zenoh":
    import zenoh

    session = zenoh.open(zenoh.Config())
    if role == "receive":
        subscriber = session.declare_subscriber("scan", lambda sample: arrived(sample.payload.to_bytes()))
        wait_for_all()
    else:
        publisher = session.declare_publisher("scan")
        send_all(publisher.put)
    session.close()

elif transport == "ros":
    import rclpy
    from rclpy.qos import QoSProfile, ReliabilityPolicy, qos_profile_sensor_data
    from std_msgs.msg import UInt8MultiArray

    rclpy.init()
    node = rclpy.create_node(f"bench_{role}")
    qos = QoSProfile(depth=10, reliability=ReliabilityPolicy.RELIABLE) if RELIABLE else qos_profile_sensor_data
    if role == "receive":
        node.create_subscription(UInt8MultiArray, "bench", lambda message: arrived(message.data), qos)
        last = (-1, time.time())
        while len(delays) < COUNT:
            rclpy.spin_once(node, timeout_sec=0.2)
            if len(delays) != last[0]:
                last = (len(delays), time.time())
            elif delays and time.time() - last[1] > 3:
                break
    else:
        publisher = node.create_publisher(UInt8MultiArray, "bench", qos)
        send_all(lambda data: publisher.publish(UInt8MultiArray(data=data)))

if role == "receive":
    report()
