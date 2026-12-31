import { Metadata } from "next"
import { Cheatsheet } from "@/components/cheatsheet"

export const metadata: Metadata = {
  title: "Networking Cheatsheet | Juan Rodriguez Monti",
  description: "Quick reference guide for networking concepts, protocols, and commands",
}

const sections = [
  {
    title: "Network Protocols",
    commands: [
      {
        command: "HTTP/HTTPS",
        description: "Application layer protocol for web",
      },
      {
        command: "TCP",
        description: "Transport layer, reliable connection",
      },
      {
        command: "UDP",
        description: "Transport layer, connectionless",
      },
      {
        command: "IP",
        description: "Network layer protocol",
      },
      {
        command: "DNS",
        description: "Domain Name System",
      },
    ],
  },
  {
    title: "Network Commands",
    commands: [
      {
        command: "ping hostname",
        description: "Test network connectivity",
      },
      {
        command: "traceroute hostname",
        description: "Trace route to host",
      },
      {
        command: "netstat -tuln",
        description: "Show listening ports",
      },
      {
        command: "nslookup domain",
        description: "DNS lookup",
      },
      {
        command: "dig domain",
        description: "DNS information",
      },
    ],
  },
  {
    title: "Network Security",
    commands: [
      {
        command: "iptables -L",
        description: "List firewall rules",
      },
      {
        command: "ufw status",
        description: "Check firewall status",
      },
      {
        command: "nmap -sV host",
        description: "Port scan with version",
      },
      {
        command: "tcpdump -i eth0",
        description: "Capture network traffic",
      },
      {
        command: "openssl s_client -connect host:443",
        description: "Test SSL connection",
      },
    ],
  },
  {
    title: "Network Configuration",
    commands: [
      {
        command: "ifconfig",
        description: "Network interface config",
      },
      {
        command: "ip addr",
        description: "Show IP addresses",
      },
      {
        command: "route -n",
        description: "Show routing table",
      },
      {
        command: "hostname -I",
        description: "Show IP address",
      },
      {
        command: "nmcli device show",
        description: "Network manager info",
      },
    ],
  },
  {
    title: "Network Troubleshooting",
    commands: [
      {
        command: "mtr hostname",
        description: "Network diagnostic tool",
      },
      {
        command: "telnet host port",
        description: "Test port connectivity",
      },
      {
        command: "curl -I url",
        description: "Check HTTP headers",
      },
      {
        command: "wireshark",
        description: "Network protocol analyzer",
      },
      {
        command: "ss -tuln",
        description: "Socket statistics",
      },
    ],
  },
  {
    title: "Network Services",
    commands: [
      {
        command: "systemctl status nginx",
        description: "Check web server status",
      },
      {
        command: "systemctl status sshd",
        description: "Check SSH service",
      },
      {
        command: "systemctl status dnsmasq",
        description: "Check DNS service",
      },
      {
        command: "systemctl status dhcpd",
        description: "Check DHCP service",
      },
      {
        command: "systemctl status iptables",
        description: "Check firewall service",
      },
    ],
  },
]

export default function NetworkingCheatsheetPage() {
  return (
    <Cheatsheet
      title="Networking Cheatsheet"
      intro="Essential networking concepts, protocols, and commands for system administrators and developers."
      sections={sections}
    />
  )
}
