import { Metadata } from "next"
import { Cheatsheet } from "@/components/cheatsheet"

export const metadata: Metadata = {
  title: "Git Cheatsheet | Juan Rodriguez Monti",
  description: "Quick reference guide for Git commands and workflow patterns",
}

const sections = [
  {
    title: "Basic Commands",
    commands: [
      {
        command: "git init",
        description: "Initialize a new Git repository",
      },
      {
        command: "git clone <url>",
        description: "Clone a repository",
      },
      {
        command: "git status",
        description: "Check status of working directory",
      },
      {
        command: "git add <file>",
        description: "Stage changes for commit",
      },
      {
        command: "git commit -m \"message\"",
        description: "Commit staged changes",
      },
      {
        command: "git push",
        description: "Push commits to remote",
      },
      {
        command: "git pull",
        description: "Pull changes from remote",
      },
    ],
  },
  {
    title: "Branching & Merging",
    commands: [
      {
        command: "git branch",
        description: "List all local branches",
      },
      {
        command: "git branch <name>",
        description: "Create a new branch",
      },
      {
        command: "git checkout <branch>",
        description: "Switch to a branch",
      },
      {
        command: "git checkout -b <name>",
        description: "Create and switch to new branch",
      },
      {
        command: "git merge <branch>",
        description: "Merge branch into current branch",
      },
      {
        command: "git branch -d <branch>",
        description: "Delete a branch",
      },
    ],
  },
  {
    title: "Advanced Operations",
    commands: [
      {
        command: "git stash",
        description: "Temporarily store changes",
      },
      {
        command: "git stash pop",
        description: "Apply and remove stashed changes",
      },
      {
        command: "git reset <file>",
        description: "Unstage changes",
      },
      {
        command: "git reset --hard HEAD",
        description: "Discard all local changes",
      },
      {
        command: "git log",
        description: "View commit history",
      },
      {
        command: "git rebase <branch>",
        description: "Reapply commits on top of another branch",
      },
    ],
  },
  {
    title: "Remote Operations",
    commands: [
      {
        command: "git remote -v",
        description: "List remote repositories",
      },
      {
        command: "git remote add origin <url>",
        description: "Add a remote repository",
      },
      {
        command: "git fetch",
        description: "Download objects and refs from remote",
      },
      {
        command: "git pull --rebase",
        description: "Pull with rebase instead of merge",
      },
      {
        command: "git push -u origin <branch>",
        description: "Push and set upstream branch",
      },
    ],
  },
]

export default function GitCheatsheetPage() {
  return (
    <Cheatsheet
      title="Git Cheatsheet"
      intro="Essential Git commands and workflow patterns for version control. Copy commands with a click and keep your development workflow smooth."
      sections={sections}
    />
  )
}
