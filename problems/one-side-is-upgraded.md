---
title: One side is upgraded
answer: With no check the old reader gets 770 mm and 1,029 mm with no error, a hash of the definition refuses the message, and no system notices a change of unit
---

A service sends where the robot is as two whole numbers of millimeters, 2
bytes each with the low byte first. Version 1 of the message:

```
uint16 x_mm
uint16 y_mm
```

The team that owns the sender adds a mode, 1 byte, at the front. Version
2:

```
uint8 mode
uint16 x_mm
uint16 y_mm
```

The sender is updated. The reader, owned by another team, is still built
from version 1 and takes the first 4 bytes of a message as x and y. A
number of 2 bytes is its second byte × 256 + its first byte.

The robot is at x = 1,283 mm and y = 2,308 mm, in mode 2. The sender
sends these 5 bytes, written as numbers from 0 to 255.

```
2   3 5   4 9
```

1. The two programs send the bytes with no check. Find the x and y that
   the reader gets, and say whether anything reports an error.
2. The two programs use a system that sends a hash of the definition with
   every message, as LCM does. Say what the reader gets.
3. A different change: the definition stays exactly as in version 1, and
   the sender starts writing centimeters. Say which of the two systems
   notices.

## Solution

### Read them as version 1

The old reader takes the first 4 bytes as two pairs.

| Field | Bytes | Value |
|---|---|---|
| x | `2 3` | 3 × 256 + 2 = 770 mm |
| y | `5 4` | 4 × 256 + 5 = 1,029 mm |

One byte, 9, is left over. There is no error. Both numbers are places
inside the room, half a meter and more from where the robot is.

### Send a hash with it

The hash is computed from the text of the definition, so the two versions
have different hashes. The reader compares the hash in the message with
its own, finds they differ, and refuses the message. It gets no position
at all, and it is told why.

No position is the better of the two failures. A service with no position
can stop the robot. A service with a wrong position drives it.

### Change the unit

The definition is the same text, so the bytes have the same form and
the hash is the same. Both systems pass the message. The reader takes
128 centimeters as 128 millimeters.

No system notices, because the unit is not in the bytes. It is in what
the two teams agreed the bytes mean. A change of meaning has to be made
as a change the software can see: a new field name (`x_cm`), or a new
topic.

### Compare the two changes

| Change | No check | Hash of the definition |
|---|---|---|
| Field added | Wrong values, no error | Refused |
| Unit changed | Wrong values, no error | Wrong values, no error |

A hash also refuses changes that would have done no harm, such as a
field added at the end, which an old reader could have ignored. Formats
that are meant to change, such as Protocol Buffers, let an old reader
skip a field it does not know.

### Run it

```python
import struct
new = struct.pack("<BHH", 2, 1283, 2308)
print(new.hex(" "))
print(struct.unpack("<HH", new[:4]))
```
