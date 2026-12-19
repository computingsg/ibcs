/* A2 Networks: Packet Archipelago */

/* ===================== A2.1 Network fundamentals ===================== */
CASE('A2.1.1', [
  story(`<p>Mira lands on the Packet Archipelago, where every island is a network. Her smartwatch talks to her phone, her phone joins the school Wi-Fi, the school links to the Ministry’s offices across Singapore, and she secretly tunnels back home to grab a file. Four different kinds of network, all before recess!</p>`),
  `<p>A <span class="keyterm">network</span> is two or more devices connected so they can share data and resources (files, printers, internet access). Networks are described by their size, who controls them, and how they are used.</p>`,
  table(['Type', 'Scale', 'Typical example', 'Characteristics'], [
    ['<b>PAN</b> Personal area network', 'A few metres around one person', 'Phone ↔ earbuds, smartwatch via Bluetooth', 'Low power, short range, few devices'],
    ['<b>LAN</b> Local area network', 'A home, school or office building', 'School Wi-Fi and wired computer labs', 'Owned and managed by one organization; fast; usually Ethernet and Wi-Fi'],
    ['<b>WAN</b> Wide area network', 'Cities, countries, the world', 'A bank linking all its branches; the internet itself', 'Uses leased lines, fibre and satellites from telecom providers; slower and costlier per link'],
    ['<b>VPN</b> Virtual private network', 'Any distance, over the internet', 'A teacher securely reaching school files from home', 'An encrypted “tunnel” over a public network that makes a remote device behave as if it were on the private LAN']
  ]),
  { w: 'bins', id: 'b1', title: 'Name that network', bins: ['PAN', 'LAN', 'WAN', 'VPN'], items: [['Wireless earbuds paired to a phone', 0, 'A couple of metres around one person.'], ['Thirty PCs in a school lab sharing a printer', 1, 'One room or building.'], ['An airline connecting check-in desks in 40 countries', 2, 'Spread across countries.'], ['Working from a café, securely connected to the office network', 3, 'A private, encrypted tunnel through a public network.'], ['A fitness tracker syncing to a phone', 0, 'Devices worn or carried by one person.'], ['A home Wi-Fi router connecting laptops and a smart TV', 1, 'One home is a local area.']], why: 'PAN, LAN and WAN differ in reach: a person, a place, the planet. A VPN is about privacy, not size.' },
  { w: 'reflect', id: 'r', lp: 'inquirer', q: 'Count the networks you used today. Which one would you miss most if it disappeared for a week?' }
]);

CASE('A2.1.2', [
  story(`<p>A storm knocks out power in one district, yet Mira’s video streams on, her bus app still shows arrival times, and the self-driving shuttle at the science park keeps going. Bit explains: “That’s thanks to modern digital infrastructure: lots of systems designed so no single failure stops everything.”</p>`),
  { w: 'cards', id: 'c1', title: 'Five pillars of modern infrastructure', q: 'Tap each pillar to uncover its purpose, benefits and limitations.', cards: [
    ['🌐 The internet', '<b>Purpose:</b> a global network of networks linking billions of devices. <b>Benefits:</b> worldwide communication, information and commerce. <b>Limitations:</b> security threats, misinformation, unequal access (the digital divide).'],
    ['☁️ Cloud computing', '<b>Purpose:</b> on-demand computing resources over the internet. <b>Benefits:</b> scalable, pay-as-you-go, accessible anywhere. <b>Limitations:</b> needs internet, data privacy and vendor lock-in.'],
    ['🕸️ Distributed systems', '<b>Purpose:</b> many computers cooperating as one system (e.g. search engines, blockchains). <b>Benefits:</b> fault tolerance, huge scale. <b>Limitations:</b> complex to design, keep consistent and secure.'],
    ['📍 Edge computing', '<b>Purpose:</b> process data close to where it is produced (traffic cameras, factory sensors, phones). <b>Benefits:</b> low latency, less bandwidth, privacy. <b>Limitations:</b> many devices to manage and secure, limited power.'],
    ['📶 Mobile networks', '<b>Purpose:</b> wireless connectivity via cell towers (4G, 5G). <b>Benefits:</b> connectivity on the move, IoT, high 5G speeds. <b>Limitations:</b> coverage gaps, congestion, cost, signal blocked by buildings.']] },
  { w: 'quiz', id: 'q1', title: 'Edge or cloud?', q: 'A self-driving shuttle must brake within 20 milliseconds when a child runs onto the road. Where should the image recognition run?', options: ['On edge hardware inside the shuttle', 'In a cloud data centre overseas', 'On a distributed blockchain', 'On a remote VPN server'], answer: 0, why: 'Sending images to the cloud and back adds too much latency (and fails without signal). Time-critical decisions are made at the edge; the cloud can still be used later for training models.', hints: [null, 'The round trip to another continent takes longer than 20 ms. And what if the signal drops?', 'Blockchains are built for trust, not speed. Each update takes seconds or minutes.', 'A VPN adds privacy and also adds delay. The decision would still be made far away.'] },
  { w: 'reflect', id: 'r', lp: 'caring', q: 'Not everyone has fast, reliable internet. Who might be left out as more services move online, and what could communities do about it?' }
]);

CASE('A2.1.3', [
  story(`<p>Mira follows a cat video from a server in California to her phone. On the way it passes through a modem, a hardware firewall, a router, a switch and a wireless access point. “Each one has a job,” says Bit. “Let’s meet the team.”</p>`),
  { w: 'cards', id: 'c1', title: 'Meet the devices', q: 'Tap each card to discover what it does.', cards: [
    ['🚪 Gateway', 'Connects two networks that use different protocols or architectures and translates between them, e.g. a home network and the internet, or a building’s IoT network and the cloud.'],
    ['🛡️ Hardware firewall', 'A dedicated device that inspects traffic entering and leaving a network and blocks what breaks the rules. (A software firewall runs on one computer and protects just that device.)'],
    ['📞 Modem', 'Modulator-demodulator: converts the computer’s digital signals into signals that can travel over the provider’s line (cable, phone line, fibre), and back.'],
    ['🧭 Router', 'Forwards packets between different networks using IP addresses, choosing the best path. Your home router links your LAN to the internet.'],
    ['🔀 Switch', 'Connects devices within a LAN and sends each frame only to the device it is meant for, using MAC addresses.'],
    ['📡 Wireless access point (WAP)', 'Lets wireless devices join a wired network using Wi-Fi.'],
    ['🔌 Network interface card (NIC)', 'The hardware in each device that connects it to a network. It has a unique MAC address.']] },
  fig(`<svg viewBox="0 0 760 170" role="img" aria-label="Path from internet through modem, firewall, router, switch and access point to devices">${['☁️ Internet', '📞 Modem', '🛡️ Firewall', '🧭 Router', '🔀 Switch', '📡 WAP', '📱 Phone'].map((t, i) => `<rect x="${10 + i * 107}" y="55" width="95" height="56" rx="14" fill="${['#DDEEFF', '#fff', '#FFE3E3', '#fff', '#fff', '#fff', '#FCE1EF'][i]}" stroke="#3A9BFF" stroke-width="2.5"/><text x="${57 + i * 107}" y="88" text-anchor="middle" font-size="13" font-weight="800">${t}</text>${i < 6 ? `<line x1="${105 + i * 107}" y1="83" x2="${117 + i * 107}" y2="83" stroke="#3A9BFF" stroke-width="4"/>` : ''}`).join('')}<text x="380" y="150" text-anchor="middle" font-size="12" fill="#4b4766">In many homes, one box combines modem, firewall, router, switch and access point.</text></svg>`, 'A typical journey into a home or school network.'),
  { w: 'match', id: 'm1', title: 'Device detective', pairs: [['Uses MAC addresses to deliver frames inside the LAN', 'Switch'], ['Uses IP addresses to forward packets between networks', 'Router'], ['Converts digital data to signals for the ISP’s line', 'Modem'], ['Lets laptops join the network wirelessly', 'Wireless access point'], ['Filters traffic by rules at the network edge', 'Hardware firewall'], ['Built into every device; has a MAC address', 'NIC']], why: 'Switches work inside a network (MAC addresses), routers work between networks (IP addresses), and the rest get you connected or keep you safe.' },
  clue('HL: devices and the TCP/IP layers', `<p><span class="hl">HL</span> Each device works mainly at one layer of the TCP/IP model: NICs, switches and WAPs at the <b>network interface (link) layer</b>; routers at the <b>internet layer</b>; firewalls at the internet and transport layers (and application layer for advanced ones); gateways can work at any layer, up to the <b>application layer</b>. You’ll meet the layers in A2.1.5.</p>`),
  { w: 'reflect', id: 'r', lp: 'knowledgeable', q: 'Find your home router (or picture it). Which of these device roles do you think it combines?' }
]);

CASE('A2.1.4', [
  story(`<p>Mira joins a video call, downloads homework, loads her school portal, and her laptop gets an IP address the moment she arrives in class. Each of these follows a different set of rules. Bit: “Protocols are the etiquette of the internet. Without them, devices would just shout at each other.”</p>`),
  `<p>A <span class="keyterm">protocol</span> is an agreed set of rules for formatting, sending and receiving data, so different devices can understand each other.</p>`,
  table(['Protocol', 'Layer', 'What it does', 'Used for'], [
    ['<b>TCP</b> Transmission Control Protocol', 'Transport', 'Connection-oriented and reliable: sets up a connection (handshake), numbers segments, acknowledges them, resends lost ones and delivers them in order.', 'Web pages, email, file downloads'],
    ['<b>UDP</b> User Datagram Protocol', 'Transport', 'Connectionless and fast: just sends datagrams, no acknowledgements or resending.', 'Live video calls, online games, streaming, DNS lookups'],
    ['<b>HTTP</b> Hypertext Transfer Protocol', 'Application', 'Requests and delivers web resources (GET, POST…). Plain text: anyone on the path could read it.', 'Web browsing (old/insecure sites)'],
    ['<b>HTTPS</b>', 'Application', 'HTTP encrypted with TLS, with the server proving its identity using a digital certificate.', 'Logins, banking, almost all websites today'],
    ['<b>DHCP</b> Dynamic Host Configuration Protocol', 'Application', 'Automatically gives a device an IP address, subnet mask, default gateway and DNS server when it joins a network.', 'Joining any Wi-Fi network']
  ]),
  { w: 'bins', id: 'b1', title: 'TCP or UDP?', bins: ['TCP (every byte must arrive)', 'UDP (speed beats perfection)'], items: [['Downloading an app update', 0, 'One missing byte would corrupt the whole app.'], ['A live esports stream', 1, 'A dropped frame is better than a stream that freezes to wait for it.'], ['Sending an email with an attachment', 0, 'The attachment must arrive complete and in order.'], ['Voice in an online game', 1, 'Late sound is useless, so skip what’s lost and keep going.'], ['Loading your school’s timetable web page', 0, 'A page with missing pieces would be broken.'], ['A video call with grandma', 1, 'A tiny glitch beats a long pause.']],
    why: 'TCP guarantees complete, ordered delivery (essential for files and pages). UDP skips the checks, so a lost packet is just a tiny glitch, much better than freezing a live call while waiting for a resend.' },
  { w: 'quiz', id: 'q1', title: 'Padlock mystery', q: 'Mira sees <code>http://</code> (no padlock) on a site asking for her password. What is the main risk?', options: ['Her password travels unencrypted and can be read by anyone intercepting the traffic', 'The page will load more slowly', 'Her computer will get a new IP address', 'The website cannot use images'], answer: 0, why: 'Without TLS encryption, data travels as readable text. HTTPS encrypts it and the certificate helps prove the site is genuine.', hints: [null, 'Encryption adds only a tiny delay, and speed isn’t the danger here.', 'IP addresses have nothing to do with the padlock.', 'Plain HTTP shows images perfectly well. Think about who else can read what she types.'] },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Why do you think browsers now warn people loudly about plain HTTP sites? Who benefits?' }
]);

CASE('A2.1.5', [
  story(`<p>Mira types a message to her friend Arjun in India. Bit offers a slow-motion replay: the message gets wrapped like a gift in four layers of envelopes, travels, then gets unwrapped layer by layer at the other end.</p>`),
  `<p>The <span class="keyterm">TCP/IP model</span> splits networking into four layers. Each layer has one job and talks only to the layers directly above and below it. Sending data goes <b>down</b> the layers, adding a header each time (<b>encapsulation</b>); receiving goes <b>up</b>, removing headers.</p>`,
  table(['Layer', 'Role', 'Examples', 'Data unit'], [
    ['4 · Application', 'Provides network services to apps: what the data means', 'HTTP/HTTPS, DNS, DHCP, SMTP, FTP', 'Message / data'],
    ['3 · Transport', 'End-to-end delivery between programs (ports); reliability with TCP or speed with UDP; segmentation', 'TCP, UDP', 'Segment / datagram'],
    ['2 · Internet', 'Logical addressing (IP addresses) and routing packets across networks', 'IP (IPv4/IPv6), ICMP', 'Packet'],
    ['1 · Network interface', 'Physically sending bits on the local link; MAC addresses; framing and error checks', 'Ethernet, Wi-Fi', 'Frame / bits']
  ]),
  { w: 'order', id: 'o1', title: 'Send Mira’s message', q: 'Put the sending steps in order.', items: [
    'Application layer: the chat app formats the message using an application protocol (e.g. HTTPS)',
    'Transport layer: TCP splits it into segments, adds port numbers and sequence numbers',
    'Internet layer: IP adds source and destination IP addresses to make packets',
    'Network interface layer: frames are created with MAC addresses and sent as signals over Wi-Fi',
    'Routers along the way read IP headers and forward the packets towards India',
    'At Arjun’s phone, each layer removes its header and passes the data up until the app shows the message'], why: 'On the way out, each layer wraps the data in its own header (encapsulation). The receiver unwraps them in the opposite order.' },
  { w: 'match', id: 'm1', title: 'Which layer worries about it?', pairs: [['Which app (port) gets the data', 'Transport'], ['The best path across the internet', 'Internet'], ['What a web page request looks like', 'Application'], ['Turning bits into radio waves for Wi-Fi', 'Network interface'], ['Resending a lost segment', 'Transport']], why: 'Application: what the message means. Transport: which app, and did everything arrive. Internet: which route. Network interface: the actual signals.' },
  { w: 'reflect', id: 'r', lp: 'thinker', q: 'Why is it smart to split networking into layers? Think about what happens when Wi-Fi is replaced by 5G: which layers need to change?' }
]);

/* ===================== A2.2 Network architecture ===================== */
CASE('A2.2.1', [
  story(`<p>The school is rewiring its new building. One engineer wants every computer cabled to a central switch; another wants everything connected to everything. Mira is asked to advise. Time to test the shapes!</p>`),
  `<p>A <span class="keyterm">topology</span> is the arrangement of devices and links in a network.</p>`,
  panels([
    ['⭐ Star', '<p>Every device connects to a central switch. Easy to add devices and find faults; one cable failing affects only one device. <b>But</b> if the central switch fails, everything goes down. Used in almost every home, school and office LAN.</p>'],
    ['🕸️ Mesh', '<p>Devices connect to many (full mesh: all) others, so data has multiple paths. Very resilient and good for load sharing. <b>But</b> lots of cabling or radio links, so costly and complex. Used in the internet backbone, mesh Wi-Fi and military networks.</p>'],
    ['🧩 Hybrid', '<p>Combines topologies, e.g. several stars linked by a backbone or mesh. Flexible and scalable for large sites like campuses and hospitals, at the cost of more complex design and management.</p>']
  ]),
  { w: 'topology', id: 's1', title: 'Topology stress test', q: 'Choose a topology and make devices fail. Try at least two topologies. Which survives a broken switch?' },
  { w: 'quiz', id: 'q1', title: 'Advise the school', q: 'The school needs a cheap, easy-to-manage network for 40 classrooms, but the server room must stay connected even if one link fails. Best choice?', options: ['Hybrid: a star in each classroom, with a small mesh of links between the core switches and server room', 'Full mesh between all 1,200 devices', 'One giant star with a single switch', 'No network, just USB sticks'], answer: 0, why: 'A hybrid gives cheap, simple stars where devices connect, plus redundant (meshed) links where reliability really matters.', hints: [null, 'That would need hundreds of thousands of cables!', 'If that one switch dies, the whole school goes dark.', 'Bit giggles. And how would the server room stay connected?'] },
  { w: 'reflect', id: 'r', lp: 'thinker', q: 'Mesh networks are more resilient but costlier. When is the extra cost worth it? Think of hospitals, games, and your home.' }
]);

CASE('A2.2.2', [
  story(`<p>Mira types <code>www.moe.gov.sg</code> and presses Enter. In under a second, at least four different servers help her. Bit puts on a detective hat: “Let’s find out who they are.”</p>`),
  `<p>A <span class="keyterm">server</span> is a computer or program that provides a service to clients over a network.</p>`,
  { w: 'cards', id: 'c1', title: 'Server line-up', cards: [
    ['📖 DNS server', 'The internet’s phone book: translates domain names (example.com) into IP addresses.'],
    ['🎫 DHCP server', 'Hands out IP addresses and network settings automatically when devices join.'],
    ['🗄️ File server', 'Stores files centrally so users can share and back them up, with access permissions.'],
    ['✉️ Mail server', 'Sends (SMTP), receives and stores email, and lets clients fetch it (IMAP/POP3).'],
    ['🕵️ Proxy server', 'An intermediary between clients and the internet: can cache popular pages, filter content and hide clients’ IP addresses.'],
    ['🌍 Web server', 'Stores websites and responds to HTTP/HTTPS requests by sending pages, images and data.']] },
  { w: 'order', id: 'o1', title: 'Solve the DNS lookup', q: 'Put the steps of a DNS lookup in order (assume nothing is cached).', items: [
    'The browser asks the local resolver (usually your ISP’s DNS server) for the IP of www.example.com',
    'The resolver asks a root server, which points it to the .com top-level domain servers',
    'The .com server points it to the authoritative name server for example.com',
    'The authoritative server replies with the IP address',
    'The resolver caches the answer and returns it to the browser',
    'The browser connects to the web server at that IP address'], why: 'The resolver reads the name from the right-hand end: root, then .com, then the domain’s own name server. Then it remembers the answer for next time.' },
  { w: 'order', id: 'o2', title: 'DHCP’s DORA dance', q: 'A new laptop joins the Wi-Fi. Order the DHCP messages.', items: ['Discover: the laptop broadcasts “Is there a DHCP server?”', 'Offer: the server offers an available IP address', 'Request: the laptop requests that address', 'Acknowledge: the server confirms and leases the address for a set time'], why: 'D-O-R-A: Discover, Offer, Request, Acknowledge. Four short messages and the laptop has an address.' },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'A school proxy server filters some websites. Where is the line between protecting students and restricting their right to information?' }
]);

CASE('A2.2.3', [
  story(`<p>Mira and her friends want to share a 4 GB game mod. Option A: upload it to a school server everyone downloads from. Option B: share it directly between their laptops. Which wins? Bit says, “Depends what you care about.”</p>`),
  panels([
    ['🏢 Client–server', '<p>Central servers provide services; clients request them. <b>Pros:</b> central control, security, backups and updates; easier to manage. <b>Cons:</b> the server can become a bottleneck or single point of failure; costly to run and scale. <b>Examples:</b> web, email, online banking, school learning platforms, most online games.</p>'],
    ['🤝 Peer-to-peer (P2P)', '<p>Every device (peer) is both client and server, sharing directly. <b>Pros:</b> no costly central server; gets faster as more peers join; no single point of failure. <b>Cons:</b> harder to secure and control; data spread out; peers may go offline. <b>Examples:</b> BitTorrent, blockchain, some video calling, local file sharing (AirDrop).</p>']
  ]),
  { w: 'bins', id: 'b1', title: 'Which model?', bins: ['Client–server', 'Peer-to-peer'], items: [['Netflix streaming a film', 0, 'Netflix’s servers hold the films, and your device asks for them.'], ['BitTorrent downloading a Linux ISO', 1, 'Everyone downloading also shares pieces with the others.'], ['Bitcoin transactions', 1, 'No central bank: every node keeps and checks the records.'], ['Your school’s Google Classroom', 0, 'Google’s servers store the work, and you log in as a client.'], ['AirDrop between two phones', 1, 'Two phones talk directly, with no server in between.'], ['Online banking', 0, 'The bank’s servers hold the accounts and control who gets in.']], why: 'Ask who holds the data: one central provider serving many clients, or equals sharing with each other?' },
  { w: 'reflect', id: 'r', lp: 'openminded', q: 'P2P is used both for legal sharing and for piracy. Is the technology neutral? How should we judge it?' }
]);

CASE('A2.2.4', [
  story(`<p>The school network is sluggish: the CCTV cameras, staff PCs, student laptops and the cafeteria tills all shout on one giant network. A student even found the exam server! Mira’s mission: divide the network into safer, faster segments.</p>`),
  `<p><span class="keyterm">Network segmentation</span> splits a network into smaller parts. Benefits: <b>security</b> (breaches are contained; sensitive systems are isolated), <b>performance</b> (less broadcast traffic and congestion) and <b>easier management</b>.</p>`,
  terms([
    ['Subnetting', 'Dividing an IP network into smaller subnetworks by borrowing host bits for the network part of the address. Devices in different subnets talk via a router.'],
    ['VLAN (virtual LAN)', 'Groups devices into separate logical networks using switch configuration, even if they plug into the same physical switches.'],
    ['CIDR notation', 'Classless inter-domain routing: writes the network size as a slash and the number of network bits, e.g. 192.168.1.0/24 means the first 24 bits identify the network, leaving 8 bits (256 addresses, 254 usable) for hosts.']
  ]),
  { w: 'cidr', id: 's1', title: 'CIDR calculator', q: 'Type addresses with different prefixes. How does the number of usable hosts change as the prefix grows?' },
  { w: 'fill', id: 'f1', title: 'Plan the school subnets', q: 'Use the calculator to help.', blanks: [['Usable hosts in a /24 network', '254', 'numeric'], ['Usable hosts in a /26 network', '62', 'numeric'], ['Network address of 192.168.10.77/26', '192.168.10.64'], ['Smallest prefix (/n) that gives at least 500 usable hosts', '/23', ''], ['Subnet mask for /24', '255.255.255.0']], why: 'Usable hosts = 2^(32 − prefix) − 2 (network and broadcast addresses are reserved). /26 → 2⁶ − 2 = 62. /23 → 2⁹ − 2 = 510.' },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Why should the exam server and CCTV be on separate segments from student laptops? What could go wrong if they weren’t?' }
]);

/* ===================== A2.3 Data transmission ===================== */
CASE('A2.3.1', [
  story(`<p>Mira runs <code>ipconfig</code> at school and sees <code>192.168.4.37</code>. Then she checks “what is my IP” online and sees a totally different number. Is the internet lying to her?</p>`),
  panels([
    ['IPv4', '<p>32-bit addresses written as four denary numbers, e.g. <code>203.117.12.5</code>. About 4.3 billion addresses, which have run out.</p>'],
    ['IPv6', '<p>128-bit addresses written in hexadecimal groups, e.g. <code>2001:db8:85a3::8a2e:370:7334</code>. About 3.4 × 10³⁸ addresses, enough for every grain of sand to have billions. Also simplifies routing and auto-configuration.</p>']
  ]),
  table(['', 'Meaning', 'Example'], [
    ['<b>Public</b> IP', 'Globally unique, reachable on the internet, assigned by ISPs', 'Your school’s router facing the internet'],
    ['<b>Private</b> IP', 'Used only inside a LAN; not routed on the internet; reused by millions of networks. Ranges: 10.x.x.x, 172.16–31.x.x, 192.168.x.x', 'Your laptop at 192.168.4.37'],
    ['<b>Static</b> IP', 'Fixed, set manually; never changes', 'Web servers, printers, the school’s DNS server'],
    ['<b>Dynamic</b> IP', 'Leased automatically by DHCP and may change', 'Student laptops and phones']
  ]),
  clue('Special address: 127.0.0.1', `<p>The <b>loopback</b> address (<code>localhost</code>) always means “this very computer”. Developers use it to test servers on their own machine.</p>`),
  clue('NAT solves the mystery', `<p><b>Network address translation</b> lets many devices with private IPs share one public IP. The router swaps the private source address for its public one on the way out, remembers which device asked, and swaps back when the reply arrives. That’s why Mira sees two different addresses! NAT saves IPv4 addresses and hides internal devices from the outside.</p>`),
  { w: 'bins', id: 'b1', title: 'Public or private?', bins: ['Private', 'Public', 'Special'], items: [['192.168.1.10', 0, '192.168.x.x is reserved for private networks.'], ['8.8.8.8', 1, 'A real internet address: one of Google’s public DNS servers.'], ['10.0.0.254', 0, 'Everything starting with 10. is private.'], ['172.20.5.1', 0, '172.16 to 172.31 is a private range, and 20 sits inside it.'], ['127.0.0.1', 2, 'Loopback: it always means “this very computer”.'], ['1.1.1.1', 1, 'A real internet address too: a public DNS server.']], why: 'Three private ranges to remember: 10.x.x.x, 172.16–31.x.x and 192.168.x.x. Every home and school can reuse them, because routers never pass them on to the internet.' },
  { w: 'reflect', id: 'r', lp: 'inquirer', q: 'Find your device’s IP address (Settings → Wi-Fi → details). Is it private or public? IPv4 or IPv6?' }
]);

CASE('A2.3.2', [
  story(`<p>Singapore is linked to the world by undersea cables thinner than a garden hose. Mira wonders why we don’t just use Wi-Fi for everything. Bit hands her three cables and a radio: “Compare them like a scientist.”</p>`),
  table(['Medium', 'How it carries data', 'Speed and distance', 'Interference', 'Cost and use'], [
    ['<b>Fibre-optic</b>', 'Pulses of light through glass strands', 'Very high bandwidth over very long distances', 'Immune to electromagnetic interference; hard to tap', 'Expensive to install; internet backbones, undersea cables, fibre broadband'],
    ['<b>Twisted pair</b> (copper, e.g. Cat6)', 'Electrical signals in twisted copper pairs (twisting reduces interference)', 'Good speeds up to ~100 m', 'Can suffer interference and crosstalk', 'Cheap and easy; most wired LANs'],
    ['<b>Wireless</b> (Wi-Fi, 4G/5G, Bluetooth, satellite)', 'Radio waves through the air', 'Speed drops with distance and obstacles', 'Interference from walls and other devices; can be intercepted, so encryption matters', 'No cables, mobile and flexible; shared bandwidth']
  ]),
  { w: 'quiz', id: 'q1', title: 'Pick the medium', q: 'A hospital MRI room has strong magnetic fields. Which medium should connect its scanner to the server room 300 m away?', options: ['Fibre-optic', 'Wi-Fi', 'Twisted pair copper', 'Bluetooth'], answer: 0, why: 'Fibre uses light, so it is immune to electromagnetic interference, and it easily covers 300 m (twisted pair is limited to about 100 m).', hints: [null, 'Radio signals struggle with strong interference and thick shielded walls.', 'Copper picks up electromagnetic interference, and 300 m is too far for a single run.', 'Bluetooth reaches about 10 metres.'] },
  { w: 'bins', id: 'b1', title: 'Match the medium to the job', bins: ['Fibre-optic', 'Twisted pair', 'Wireless'], items: [['Linking Singapore to Europe under the sea', 0, 'Only light in glass carries that much data that far.'], ['Connecting 30 lab PCs to a switch cheaply', 1, 'Cheap, easy to install and fine up to 100 m.'], ['Phones in a crowded canteen', 2, 'People move around, and nobody wants a cable for every phone.'], ['A farm’s moisture sensors spread over fields', 2, 'Running cables across fields isn’t practical.'], ['A data centre backbone between buildings', 0, 'Huge capacity between buildings, with no interference.'], ['A wired desktop in a home office', 1, 'A short, cheap, reliable cable run.']], why: 'Fibre for distance and capacity, copper for cheap short runs, wireless for anything that moves or can’t be cabled.' },
  { w: 'reflect', id: 'r', lp: 'balanced', q: 'Wireless is convenient, wired is reliable. When do you prefer each one in your own life (gaming, exams, travel)?' }
]);

CASE('A2.3.3', [
  story(`<p>Mira sends a 5 MB photo. It doesn’t travel as one big blob. It’s chopped into thousands of little <b>packets</b> that may take different routes and arrive in a jumble, yet the photo appears perfectly. Bit: “It’s like posting a jigsaw puzzle in separate envelopes, each numbered.”</p>`),
  `<p>In <span class="keyterm">packet switching</span>, data is broken into packets. Each packet has a <b>header</b> (source and destination IP addresses, sequence number, protocol, time-to-live), a <b>payload</b> (a chunk of the data) and often a <b>trailer</b> (error-checking data). Packets travel independently; routers forward each one along the best available path; at the destination they are reordered and reassembled.</p>`,
  { w: 'packets', id: 's1', title: 'Packet journey simulator', q: 'Send the message. Then turn on “unreliable network” and send again. How does the receiver rebuild the message?' },
  clue('Switches vs routers on the journey', `<p>Inside a LAN, <b>switches</b> move frames between devices using MAC addresses. Between networks, <b>routers</b> read each packet’s destination IP address, look up their routing table and forward it to the next hop. Because packets can take different paths, the network shares links efficiently and routes around failures.</p>`),
  { w: 'multi', id: 'q1', title: 'Why packets?', q: 'Which are genuine advantages of packet switching?', options: ['Links are shared efficiently by many users at once', 'If a route fails, packets can take another path', 'Only lost packets need resending, not the whole file', 'Packets always arrive in order', 'No headers are needed'], answers: [0, 1, 2], why: 'Sharing links, routing around failures and resending only lost pieces are the big wins. Packets can arrive out of order, and headers are essential.' },
  { w: 'reflect', id: 'r', lp: 'communicator', q: 'Explain packet switching using a real-world analogy of your own (not envelopes!).' }
]);

CASE('A2.3.4', [
  story(`<p>A digger accidentally cuts a fibre cable in the city. Some networks keep working as if nothing happened; others go dark until an engineer arrives. The difference? <b>How their routers learn routes.</b></p>`),
  panels([
    ['📌 Static routing', '<p>An administrator manually enters routes into each router’s routing table. <b>Pros:</b> predictable, secure, no routing traffic, low router load. <b>Cons:</b> doesn’t adapt: if a link fails, traffic is lost until someone updates it. Doesn’t scale to big networks. <b>Good for:</b> small networks, default routes, stub networks with one exit.</p>'],
    ['🔄 Dynamic routing', '<p>Routers run routing protocols (e.g. OSPF, RIP, BGP) to share information and automatically calculate the best paths, often using algorithms like Dijkstra’s shortest path. <b>Pros:</b> adapts to failures and changes, scales well. <b>Cons:</b> uses bandwidth and CPU; more complex; must be secured against false route updates.</p>']
  ]),
  { w: 'routing', id: 's1', title: 'Cut the cable!', q: 'Cut link B–C in <b>static</b> mode, then in <b>dynamic</b> mode. Watch how the route from A to F responds.' },
  { w: 'reflect', id: 'r', lp: 'risktaker', q: 'Dynamic routing trusts other routers’ messages. What could an attacker do by sending fake route updates? How brave should networks be about trusting each other?' }
]);

/* ===================== A2.4 Network security ===================== */
CASE('A2.4.1', [
  story(`<p>The school’s IT manager shows Mira the logs: thousands of strangers knocking on the network’s door every hour. “The firewall turns most of them away,” he says. “But is that enough?”</p>`),
  `<p>A <span class="keyterm">firewall</span> monitors network traffic and allows or blocks it according to rules (based on IP addresses, ports, protocols and, for smarter firewalls, connection state and content).</p>`,
  { w: 'firewall', id: 's1', title: 'Configure the school firewall', q: 'Set the rules so useful traffic gets through and attacks are stopped.' },
  panels([
    ['💪 Strengths', '<ul><li>Blocks unauthorized access and unused ports</li><li>Enforces policy (e.g. only web and email out)</li><li>Logs traffic for investigation</li><li>Can hide internal structure (with NAT)</li></ul>'],
    ['🕳️ Limitations', '<ul><li>Can’t stop threats that look like allowed traffic (phishing links, malware in email attachments over HTTPS)</li><li>Can’t stop insider threats or infected USB sticks</li><li>Misconfigured rules create holes</li><li>Encrypted traffic is hard to inspect</li></ul>']
  ]),
  clue('NAT as a bonus shield', `<p>With NAT, devices on the LAN use private addresses that are invisible from the internet. Unsolicited incoming connections have no matching entry in the NAT table, so they are simply dropped. It isn’t a full firewall, but it adds a layer of protection.</p>`),
  { w: 'reflect', id: 'r', lp: 'thinker', q: '“We have a firewall, so we’re safe.” Write a reply explaining why this is only partly true.' }
]);

CASE('A2.4.2', [
  story(`<p>Mira joins the school’s cyber club. Their first exercise: think like an attacker so they can defend like a pro. “Ethical hackers study weaknesses,” says Bit, “so they can fix them before the bad guys find them.”</p>`),
  { w: 'cards', id: 'c1', title: 'The rogues’ gallery', cards: [
    ['🌊 DDoS', 'Distributed denial of service: thousands of compromised devices (a botnet) flood a server with traffic until real users can’t get in.'],
    ['🕵️ Man-in-the-middle (MitM)', 'An attacker secretly sits between two parties, reading or changing messages, e.g. on a fake café Wi-Fi hotspot.'],
    ['🎣 Phishing', 'Fake emails, texts or websites trick people into revealing passwords or installing malware.'],
    ['🦠 Malware', 'Malicious software: viruses, worms, trojans, ransomware (encrypts files and demands payment), spyware.'],
    ['💉 SQL injection', 'Malicious SQL typed into a web form tricks the database into revealing or deleting data.'],
    ['🔑 Weak passwords and brute force', 'Guessable passwords can be cracked by automated guessing or reused from data leaks.'],
    ['📶 Unsecured Wi-Fi and rogue access points', 'Open or poorly encrypted networks let attackers snoop on traffic.'],
    ['🩹 Unpatched software', 'Known security holes in out-of-date systems are easy targets.'],
    ['🧑‍💼 Insider threats', 'Staff or students misusing their access, deliberately or by accident.']] },
  { w: 'match', id: 'm1', title: 'Name the attack', pairs: [['“Your account is locked! Click here to verify your password”', 'Phishing'], ['The school website crashes under a flood of fake requests', 'DDoS'], ['Free airport Wi-Fi that copies everything you send', 'Man-in-the-middle'], ['All files renamed .locked with a ransom note', 'Ransomware'], ['Typing <code>\' OR 1=1 --</code> into a login form', 'SQL injection']], why: 'Each attack goes after something different: people (phishing), availability (DDoS), the connection (man-in-the-middle), your files (ransomware) or careless code (SQL injection).' },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Learning attack techniques is powerful. What principles separate an ethical hacker from a criminal?' }
]);

CASE('A2.4.3', [
  story(`<p>After the attack gallery, the cyber club builds its defence plan. Mira realises the strongest defences combine technology <em>and</em> people. “Defence in depth,” says Bit, “like the layers of an onion.”</p>`),
  table(['Countermeasure', 'Protects against'], [
    ['Firewalls and intrusion detection/prevention systems (IDS/IPS)', 'Unauthorized access, suspicious traffic patterns'],
    ['Encryption (HTTPS/TLS, VPNs, WPA3 Wi-Fi)', 'Eavesdropping and man-in-the-middle'],
    ['Strong passwords + multi-factor authentication (MFA)', 'Stolen or guessed passwords'],
    ['Regular updates and patching', 'Exploits of known vulnerabilities'],
    ['Anti-malware software', 'Viruses, ransomware, spyware'],
    ['Input validation and parameterized queries', 'SQL injection'],
    ['Backups (offline/off-site)', 'Ransomware and data loss'],
    ['Least privilege and access control', 'Insider threats, damage from compromised accounts'],
    ['DDoS protection services, rate limiting', 'Traffic floods']
  ]),
  clue('Security testing and training', `<p><b>Penetration testing:</b> authorized ethical hackers attack the system to find weaknesses. <b>Vulnerability scanning</b> checks for known issues automatically. <b>Employee (and student!) training</b> matters most of all: most breaches start with a human clicking something.</p>`),
  clue('Wireless security measures', `<p>Use <b>WPA3</b> (or WPA2) encryption with strong passphrases; change default router passwords; separate guest Wi-Fi from internal networks; disable WPS; and use MAC filtering only as a weak extra layer (MAC addresses can be spoofed).</p>`),
  { w: 'bins', id: 'b1', title: 'Pair threats with defences', bins: ['MFA', 'Patching', 'Offline backups', 'Parameterized queries', 'User training'], items: [['A password leaked in a data breach', 0, 'With a second factor, a stolen password isn’t enough by itself.'], ['A worm exploiting a 2-year-old OS bug', 1, 'The fix has existed for two years. Installing updates closes the hole.'], ['Ransomware encrypting the file server', 2, 'A copy the ransomware can’t reach lets you restore without paying.'], ['A hacker typing SQL into the login form', 3, 'The input is treated strictly as data, never as part of the SQL command.'], ['A convincing fake email from “the principal”', 4, 'People who know the tricks spot the fake.']], why: 'No single defence stops everything. Good security stacks several layers, so when one fails another catches it.' },
  { w: 'reflect', id: 'r', lp: 'caring', q: 'Which one countermeasure would you persuade your family to adopt this week? How would you explain it kindly?' }
]);

CASE('A2.4.4', [
  story(`<p>Mira wants to send her best friend a secret. Problem: everything on the internet passes through strangers’ routers. Bit grins: “Then let’s scramble it so only your friend can unscramble it. Welcome to cryptography!”</p>`),
  `<p><span class="keyterm">Encryption</span> turns readable plaintext into unreadable ciphertext using an algorithm and a <b>key</b>; decryption reverses it.</p>`,
  panels([
    ['🔑 Symmetric', '<p>The <b>same key</b> encrypts and decrypts (e.g. AES). Fast, great for bulk data. Problem: how do you share the key safely in the first place?</p>'],
    ['🔐 Asymmetric (public-key)', '<p>A matched <b>key pair</b>: a <b>public key</b> anyone may have, and a <b>private key</b> only the owner keeps (e.g. RSA, ECC). Data encrypted with the public key can only be decrypted with the private key. Slower, but solves key sharing, and enables digital signatures.</p>']
  ]),
  { w: 'crypto', id: 's1', title: 'Cipher lab', q: 'Try the shared-key Caesar cipher, then the toy RSA. Notice: in RSA you encrypt with one key and decrypt with a different one!' },
  clue('Digital certificates', `<p>How do you know a public key really belongs to your bank and not an impostor? A <b>digital certificate</b> binds a public key to an identity (e.g. the bank’s domain). It is digitally signed by a trusted <b>certificate authority (CA)</b>. Your browser checks the signature, the domain and the expiry date before showing the padlock. HTTPS then uses asymmetric encryption to agree on a symmetric session key for speed.</p>`),
  clue('Key management', `<p>Encryption is only as strong as how keys are handled: generate strong keys, store private keys securely (e.g. hardware security modules), rotate them regularly, revoke compromised certificates, and never hard-code keys in source code.</p>`),
  { w: 'quiz', id: 'q1', title: 'Which key?', q: 'Mira wants to send Arjun a secret using asymmetric encryption. Which key does she encrypt with?', options: ['Arjun’s public key', 'Arjun’s private key', 'Mira’s private key', 'Mira’s public key'], answer: 0, why: 'Encrypt with the recipient’s public key; only the recipient’s private key can decrypt. (Signing works the other way: you sign with your own private key.)', hints: { 1: 'Mira should never have Arjun’s private key!', 2: 'Encrypting with your own private key is used for signing, not secrecy: anyone with your public key could read it.', 3: 'Then only Mira could decrypt it.' } },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Governments sometimes ask for “backdoors” into encryption to catch criminals. What are the arguments on each side?' }
]);
