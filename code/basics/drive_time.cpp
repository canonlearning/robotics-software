// How long the robot should take to cross the room, by arithmetic: the
// distance divided by the top speed. Used in the class "The basics".
//
//   g++ basics/drive_time.cpp -o basics/drive_time
//   ./basics/drive_time

#include <iostream>

int main() {
  double distance = 3.8;   // meters
  double top_speed = 0.2;  // meters a second
  std::cout << distance / top_speed << " seconds\n";
}
