import { Metadata } from "next"
import { Cheatsheet } from "@/components/cheatsheet"

export const metadata: Metadata = {
  title: "Development Cheatsheet | Juan Rodriguez Monti",
  description: "Quick reference guide for development tools, practices, and workflows",
}

const sections = [
  {
    title: "Git Workflow",
    commands: [
      {
        command: "git init",
        description: "Initialize new repository",
      },
      {
        command: "git clone url",
        description: "Clone repository",
      },
      {
        command: "git checkout -b branch",
        description: "Create and switch to branch",
      },
      {
        command: "git merge branch",
        description: "Merge branch into current",
      },
      {
        command: "git rebase branch",
        description: "Rebase current branch",
      },
    ],
  },
  {
    title: "Package Management",
    commands: [
      {
        command: "npm init",
        description: "Initialize Node.js project",
      },
      {
        command: "pip install package",
        description: "Install Python package",
      },
      {
        command: "go get package",
        description: "Install Go package",
      },
      {
        command: "cargo add package",
        description: "Add Rust dependency",
      },
      {
        command: "yarn add package",
        description: "Add Node.js dependency",
      },
    ],
  },
  {
    title: "Build Tools",
    commands: [
      {
        command: "npm run build",
        description: "Build Node.js project",
      },
      {
        command: "mvn clean install",
        description: "Build Java project",
      },
      {
        command: "gradle build",
        description: "Build Gradle project",
      },
      {
        command: "cargo build",
        description: "Build Rust project",
      },
      {
        command: "go build",
        description: "Build Go project",
      },
    ],
  },
  {
    title: "Testing",
    commands: [
      {
        command: "npm test",
        description: "Run Node.js tests",
      },
      {
        command: "pytest",
        description: "Run Python tests",
      },
      {
        command: "go test ./...",
        description: "Run Go tests",
      },
      {
        command: "cargo test",
        description: "Run Rust tests",
      },
      {
        command: "jest",
        description: "Run Jest tests",
      },
    ],
  },
  {
    title: "Code Quality",
    commands: [
      {
        command: "eslint .",
        description: "Lint JavaScript code",
      },
      {
        command: "pylint .",
        description: "Lint Python code",
      },
      {
        command: "gofmt -w .",
        description: "Format Go code",
      },
      {
        command: "rustfmt .",
        description: "Format Rust code",
      },
      {
        command: "prettier --write .",
        description: "Format code with Prettier",
      },
    ],
  },
  {
    title: "Development Tools",
    commands: [
      {
        command: "docker-compose up",
        description: "Start Docker services",
      },
      {
        command: "kubectl apply -f file",
        description: "Apply Kubernetes config",
      },
      {
        command: "terraform init",
        description: "Initialize Terraform",
      },
      {
        command: "helm install release chart",
        description: "Install Helm chart",
      },
      {
        command: "aws configure",
        description: "Configure AWS CLI",
      },
    ],
  },
]

export default function DevelopmentCheatsheetPage() {
  return (
    <Cheatsheet
      title="Development Cheatsheet"
      intro="Essential development tools, practices, and workflows for modern software development."
      sections={sections}
    />
  )
}
