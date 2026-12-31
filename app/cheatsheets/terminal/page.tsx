import { Metadata } from "next"
import { Cheatsheet } from "@/components/cheatsheet"

export const metadata: Metadata = {
  title: "Terminal Cheatsheet | Juan Rodriguez Monti",
  description: "Quick reference guide for terminal commands and shortcuts",
}

const sections = [
  {
    title: "File Operations",
    commands: [
      {
        command: "ls -la",
        description: "List all files with details",
      },
      {
        command: "cp file1 file2",
        description: "Copy file1 to file2",
      },
      {
        command: "mv file1 file2",
        description: "Move/rename file1 to file2",
      },
      {
        command: "rm -rf dir",
        description: "Remove directory recursively",
      },
      {
        command: "chmod +x file",
        description: "Make file executable",
      },
    ],
  },
  {
    title: "Text Processing",
    commands: [
      {
        command: "cat file",
        description: "Display file contents",
      },
      {
        command: "grep pattern file",
        description: "Search for pattern in file",
      },
      {
        command: "sed 's/old/new/g' file",
        description: "Replace text in file",
      },
      {
        command: "awk '{print $1}' file",
        description: "Print first column",
      },
      {
        command: "sort file",
        description: "Sort file contents",
      },
    ],
  },
  {
    title: "Process Management",
    commands: [
      {
        command: "ps aux",
        description: "List all processes",
      },
      {
        command: "kill -9 pid",
        description: "Force kill process",
      },
      {
        command: "top",
        description: "Monitor system processes",
      },
      {
        command: "htop",
        description: "Interactive process viewer",
      },
      {
        command: "bg %1",
        description: "Run job in background",
      },
    ],
  },
  {
    title: "System Info",
    commands: [
      {
        command: "uname -a",
        description: "Show system info",
      },
      {
        command: "df -h",
        description: "Show disk usage",
      },
      {
        command: "free -h",
        description: "Show memory usage",
      },
      {
        command: "uptime",
        description: "Show system uptime",
      },
      {
        command: "whoami",
        description: "Show current user",
      },
    ],
  },
  {
    title: "Terminal Shortcuts",
    commands: [
      {
        command: "Ctrl + C",
        description: "Interrupt process",
      },
      {
        command: "Ctrl + D",
        description: "End of file/Exit",
      },
      {
        command: "Ctrl + Z",
        description: "Suspend process",
      },
      {
        command: "Ctrl + R",
        description: "Search history",
      },
      {
        command: "Ctrl + L",
        description: "Clear screen",
      },
    ],
  },
  {
    title: "Navigation",
    commands: [
      {
        command: "cd ~",
        description: "Go to home directory",
      },
      {
        command: "cd -",
        description: "Go to previous directory",
      },
      {
        command: "pushd dir",
        description: "Save and change directory",
      },
      {
        command: "popd",
        description: "Return to saved directory",
      },
      {
        command: "pwd",
        description: "Show current directory",
      },
    ],
  },
]

export default function TerminalCheatsheetPage() {
  return (
    <Cheatsheet
      title="Terminal Cheatsheet"
      intro="Essential terminal commands and shortcuts for efficient command-line usage."
      sections={sections}
    />
  )
}
