---
title: Three pictures out of 200
answer: A picture arrives only if all 69 of its packets do, which at 5% loss is 3 times in 100
---

In the lesson we dropped 5% of the packets and sent 200 scans and 200
camera pictures, best effort. A scan fits in 1 packet. A picture of
921,600 bytes was cut into 69 packets, and it is lost if any one of them
is.

| Packets dropped | Scans arrived, of 200 | Pictures arrived, of 200 |
|---|---|---|
| 1% | 199 | 91 |
| 5% | 191 | 3 |

1. Each packet is dropped or not independently of the others. Work out
   how many scans and how many pictures should arrive at 5%, and at 1%.
2. A robot sends its camera's pictures to a laptop over Wi-Fi that drops
   1% of packets. The laptop finds people in them. Half the pictures are
   lost. Give three ways to fix it, and say what is wrong with each.

## Solution

### Work out the scans

A scan is 1 packet, so it arrives 95% of the time at 5% loss and 99% of
the time at 1%. Of 200 that is 190 and 198. We measured 191 and 199.

### Work out the pictures

A picture arrives only when all 69 packets do.

$$0.95^{69} = 0.029$$

$$0.99^{69} = 0.50$$

Of 200 that is 6 pictures at 5% and 100 at 1%. We measured 3 and 91.

::visual{name="packets" loss="1"}

A link that loses 1 packet in 100 loses 1 scan in 100 and half of the
pictures.

### Fix it

| Fix | What is wrong with it |
|---|---|
| Send reliable | Every picture arrives, some late. At 5% loss the slowest of 200 took 424 ms, and a camera makes 13 more pictures in that time. |
| Send smaller pictures | A compressed picture of 30,000 bytes is 3 packets, and $0.99^3$ is 97%. The robot spends processor time compressing, and the laptop sees a picture with less detail. |
| Find the people on the robot | Only the result crosses the link: a few numbers, in 1 packet. The robot's computer has to be able to run the detector. |

The third is what most robots do. A link between two computers is the
place where data is most likely to be lost, so the large data stays on
one side of it. The picture still has to cross when a person wants to
look at it, and then it is compressed.

The 30,000 bytes are an example and were not measured.

### Compare with the usual mistake

The usual reading of "1% loss" is that 1% of the messages are lost. That
holds for a message of 1 packet.
