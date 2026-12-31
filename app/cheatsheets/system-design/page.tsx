import { Metadata } from "next"
import { Cheatsheet } from "@/components/cheatsheet"

export const metadata: Metadata = {
  title: "System Design Cheatsheet | Juan Rodriguez Monti",
  description: "Quick reference guide for system design patterns, architectures, and best practices",
}

const sections = [
  {
    title: "Architecture Patterns",
    commands: [
      {
        command: "Monolithic",
        description: "Single application with all components tightly coupled",
      },
      {
        command: "Microservices",
        description: "Independent services communicating via APIs",
      },
      {
        command: "Event-Driven",
        description: "Services communicate through events and messages",
      },
      {
        command: "Serverless",
        description: "Functions as a service, no server management",
      },
      {
        command: "CQRS",
        description: "Command Query Responsibility Segregation",
      },
    ],
  },
  {
    title: "Scalability",
    commands: [
      {
        command: "Horizontal Scaling",
        description: "Add more machines to distribute load",
      },
      {
        command: "Vertical Scaling",
        description: "Add more resources to existing machine",
      },
      {
        command: "Load Balancing",
        description: "Distribute traffic across multiple servers",
      },
      {
        command: "Caching",
        description: "Store frequently accessed data in memory",
      },
      {
        command: "Database Sharding",
        description: "Split database into smaller parts",
      },
    ],
  },
  {
    title: "High Availability",
    commands: [
      {
        command: "Active-Active",
        description: "Multiple active nodes serving traffic",
      },
      {
        command: "Active-Passive",
        description: "One active node, others on standby",
      },
      {
        command: "Failover",
        description: "Automatic switch to backup system",
      },
      {
        command: "Replication",
        description: "Copy data across multiple nodes",
      },
      {
        command: "Circuit Breaker",
        description: "Prevent cascading failures",
      },
    ],
  },
  {
    title: "Data Management",
    commands: [
      {
        command: "ACID",
        description: "Atomicity, Consistency, Isolation, Durability",
      },
      {
        command: "BASE",
        description: "Basically Available, Soft state, Eventually consistent",
      },
      {
        command: "CAP Theorem",
        description: "Consistency, Availability, Partition tolerance",
      },
      {
        command: "Eventual Consistency",
        description: "Data will be consistent eventually",
      },
      {
        command: "Strong Consistency",
        description: "Data is consistent immediately",
      },
    ],
  },
  {
    title: "Security",
    commands: [
      {
        command: "OAuth 2.0",
        description: "Authorization framework",
      },
      {
        command: "JWT",
        description: "JSON Web Tokens for authentication",
      },
      {
        command: "HTTPS",
        description: "Secure communication over TLS",
      },
      {
        command: "Rate Limiting",
        description: "Limit requests per user/IP",
      },
      {
        command: "CORS",
        description: "Cross-Origin Resource Sharing",
      },
    ],
  },
  {
    title: "Performance",
    commands: [
      {
        command: "CDN",
        description: "Content Delivery Network",
      },
      {
        command: "Database Indexing",
        description: "Optimize query performance",
      },
      {
        command: "Connection Pooling",
        description: "Reuse database connections",
      },
      {
        command: "Asynchronous Processing",
        description: "Handle tasks in background",
      },
      {
        command: "Compression",
        description: "Reduce data transfer size",
      },
    ],
  },
]

export default function SystemDesignCheatsheetPage() {
  return (
    <Cheatsheet
      title="System Design Cheatsheet"
      intro="Essential system design patterns, architectures, and best practices for building scalable and reliable systems."
      sections={sections}
    />
  )
}
