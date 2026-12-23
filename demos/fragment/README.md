# Fragment Lab

[Open the interactive demo](https://sanjai944.github.io/demos/fragment/) · [Portfolio](https://sanjai944.github.io/#work)

Explore how IPv4 fragmentation and a WAN outage affect UDP delivery. This standalone educational simulation sends no packets, collects no inputs and requires no installation. Open index.html directly or use GitHub Pages.

## Try the outage

1. Start at 400 Mbps, 120 Mbps per link, 4,000 IPv4 bytes and MTU 1,500.
2. Compare the first 40 seconds with the next 40 seconds when WAN 1 is down. The final 40 seconds restore the initial routing.
3. Inspect the 12 source endpoints. Switch source NAT off and compare again. The routed lab keeps the original sources.
4. Change the rate to 220 Mbps. Then try 1% independent loss per fragment. Export the CSV to compare all rates and phases.

## Model and limits

The rate counts IPv4 datagrams before fragmentation. The IPv4 header has 20 bytes and the UDP header has 8. Nonfinal fragment data is aligned to 8 bytes. The default packet contains 3,972 UDP payload bytes. Its fragments have total lengths of 1,500, 1,500 and 1,040 bytes, with offsets of 0, 185 and 370.

Offered load equals the input rate multiplied by the sum of fragment lengths divided by the original IPv4 size. A fluid capacity limit admits a fraction min(1, active capacity / offered load). The model drops excess whole datagrams before sending. The survival fraction for an admitted datagram with n fragments is (1 − loss probability) raised to n. Goodput counts only delivered UDP payload. The three phases are equally long.

At the defaults the offered load reaches 404 Mbps. The outage leaves 360 Mbps of capacity, resulting in 10.89% modeled datagram loss during the outage and 382.78 Mbps of mean UDP goodput across the full run.

Flows are assigned round-robin across active links. Source NAT assigns one example public address per link and a stable port per flow. This illustrates endpoint changes without predicting session continuity. The model assumes immediate reconvergence, no queues and no Ethernet overhead. It does not emulate a particular router, perform real NAT or measure physical links.

## Verification

Run `node test.js` in this directory with a recent Node.js release. No packages are required. The suite checks 96 combinations of rate, capacity, loss and NAT, plus 30 packet-size and MTU pairs and default scenario assertions.
