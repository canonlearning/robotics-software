# The course container: ROS 2 Jazzy, Nav2, slam_toolbox, and MuJoCo, with
# Neovim and tmux to work in it, and the middleware that week 2 compares
# (MQTT, Zenoh, and a second DDS).
# It builds for Intel and ARM processors and needs no graphics card.
FROM ros:jazzy-ros-base

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3-pip \
    ros-jazzy-navigation2 \
    ros-jazzy-slam-toolbox \
    ros-jazzy-rosbag2-storage-mcap \
    ros-jazzy-tf-transformations \
    ros-jazzy-rmw-zenoh-cpp \
    ros-jazzy-rmw-cyclonedds-cpp \
    mosquitto \
    python3-paho-mqtt \
    tcpdump \
    libosmesa6 \
    neovim \
    tmux \
    less \
    && rm -rf /var/lib/apt/lists/*

# MuJoCo comes from pip. NumPy stays the system one, because a newer NumPy
# from pip breaks the ROS packages built against it.
RUN pip install --break-system-packages --no-cache-dir \
    "mujoco==3.3.7" "numpy<2" "eclipse-zenoh==1.10.2"

# MuJoCo draws camera images on the processor.
ENV MUJOCO_GL=osmesa

WORKDIR /course
RUN echo "source /opt/ros/jazzy/setup.bash" >> /root/.bashrc
