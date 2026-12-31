import { Metadata } from "next"
import { Cheatsheet } from "@/components/cheatsheet"

export const metadata: Metadata = {
  title: "Helm Cheatsheet | Juan Rodriguez Monti",
  description: "Quick reference guide for Helm commands and common operations",
}

const sections = [
  {
    title: "Basic Commands",
    commands: [
      {
        command: "helm list",
        description: "List releases",
      },
      {
        command: "helm install name chart",
        description: "Install chart",
      },
      {
        command: "helm upgrade name chart",
        description: "Upgrade release",
      },
      {
        command: "helm uninstall name",
        description: "Uninstall release",
      },
      {
        command: "helm status name",
        description: "Show release status",
      },
    ],
  },
  {
    title: "Repository Management",
    commands: [
      {
        command: "helm repo list",
        description: "List repositories",
      },
      {
        command: "helm repo add name url",
        description: "Add repository",
      },
      {
        command: "helm repo update",
        description: "Update repositories",
      },
      {
        command: "helm repo remove name",
        description: "Remove repository",
      },
      {
        command: "helm search repo keyword",
        description: "Search repositories",
      },
    ],
  },
  {
    title: "Chart Management",
    commands: [
      {
        command: "helm create name",
        description: "Create new chart",
      },
      {
        command: "helm package chart",
        description: "Package chart",
      },
      {
        command: "helm lint chart",
        description: "Lint chart",
      },
      {
        command: "helm dependency update chart",
        description: "Update dependencies",
      },
      {
        command: "helm dependency build chart",
        description: "Build dependencies",
      },
    ],
  },
  {
    title: "Values and Templates",
    commands: [
      {
        command: "helm install name chart --set key=value",
        description: "Set value",
      },
      {
        command: "helm install name chart -f values.yaml",
        description: "Use values file",
      },
      {
        command: "helm get values name",
        description: "Get release values",
      },
      {
        command: "helm template name chart",
        description: "Render templates",
      },
      {
        command: "helm show values chart",
        description: "Show default values",
      },
    ],
  },
  {
    title: "Release Management",
    commands: [
      {
        command: "helm rollback name revision",
        description: "Rollback release",
      },
      {
        command: "helm history name",
        description: "Show release history",
      },
      {
        command: "helm get manifest name",
        description: "Get release manifest",
      },
      {
        command: "helm get hooks name",
        description: "Get release hooks",
      },
      {
        command: "helm get notes name",
        description: "Get release notes",
      },
    ],
  },
  {
    title: "Best Practices",
    commands: [
      {
        command: "helm install name chart --dry-run",
        description: "Dry run installation",
      },
      {
        command: "helm install name chart --atomic",
        description: "Atomic installation",
      },
      {
        command: "helm install name chart --timeout 5m",
        description: "Set timeout",
      },
      {
        command: "helm install name chart --namespace ns",
        description: "Set namespace",
      },
      {
        command: "helm install name chart --generate-name",
        description: "Generate release name",
      },
    ],
  },
]

export default function HelmCheatsheetPage() {
  return (
    <Cheatsheet
      title="Helm Cheatsheet"
      intro="Essential Helm commands and common operations for Kubernetes package management and deployment."
      sections={sections}
    />
  )
}
