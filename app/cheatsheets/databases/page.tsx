import { Metadata } from "next"
import { Cheatsheet } from "@/components/cheatsheet"

export const metadata: Metadata = {
  title: "Databases Cheatsheet | Juan Rodriguez Monti",
  description: "Quick reference guide for database concepts, commands, and best practices",
}

const sections = [
  {
    title: "MongoDB",
    commands: [
      {
        command: "mongosh",
        description: "Start MongoDB shell",
      },
      {
        command: "db.collection.find()",
        description: "Find all documents",
      },
      {
        command: "db.collection.insertOne({ field: 'value' })",
        description: "Insert one document",
      },
      {
        command: "db.collection.updateOne({ _id: id }, { $set: { field: 'value' } })",
        description: "Update one document",
      },
      {
        command: "db.collection.deleteOne({ _id: id })",
        description: "Delete one document",
      },
    ],
  },
  {
    title: "PostgreSQL",
    commands: [
      {
        command: "psql -U username -d database",
        description: "Connect to database",
      },
      {
        command: "\\l",
        description: "List databases",
      },
      {
        command: "\\dt",
        description: "List tables",
      },
      {
        command: "\\d table_name",
        description: "Describe table",
      },
      {
        command: "\\q",
        description: "Quit psql",
      },
    ],
  },
  {
    title: "Redis",
    commands: [
      {
        command: "redis-cli",
        description: "Start Redis CLI",
      },
      {
        command: "SET key value",
        description: "Set key-value pair",
      },
      {
        command: "GET key",
        description: "Get value by key",
      },
      {
        command: "DEL key",
        description: "Delete key",
      },
      {
        command: "KEYS *",
        description: "List all keys",
      },
    ],
  },
  {
    title: "Database Design",
    commands: [
      {
        command: "CREATE TABLE users (id SERIAL PRIMARY KEY, name VARCHAR(100))",
        description: "Create table with primary key",
      },
      {
        command: "ALTER TABLE users ADD COLUMN email VARCHAR(255) UNIQUE",
        description: "Add unique column",
      },
      {
        command: "CREATE INDEX idx_name ON users(name)",
        description: "Create index",
      },
      {
        command: "CREATE TABLE orders (id SERIAL PRIMARY KEY, user_id INTEGER REFERENCES users(id))",
        description: "Create table with foreign key",
      },
      {
        command: "CREATE VIEW user_orders AS SELECT * FROM users JOIN orders ON users.id = orders.user_id",
        description: "Create view",
      },
    ],
  },
  {
    title: "Database Maintenance",
    commands: [
      {
        command: "VACUUM ANALYZE table_name",
        description: "Vacuum and analyze table",
      },
      {
        command: "REINDEX DATABASE database_name",
        description: "Rebuild all indexes",
      },
      {
        command: "pg_dump database_name > backup.sql",
        description: "Create database backup",
      },
      {
        command: "psql database_name < backup.sql",
        description: "Restore from backup",
      },
      {
        command: "ANALYZE table_name",
        description: "Update statistics",
      },
    ],
  },
  {
    title: "Performance",
    commands: [
      {
        command: "EXPLAIN SELECT * FROM table",
        description: "Show query plan",
      },
      {
        command: "EXPLAIN ANALYZE SELECT * FROM table",
        description: "Show query execution time",
      },
      {
        command: "SELECT pg_size_pretty(pg_total_relation_size('table_name'))",
        description: "Show table size",
      },
      {
        command: "SELECT * FROM pg_stat_activity",
        description: "Show active queries",
      },
      {
        command: "SELECT * FROM pg_stat_user_tables",
        description: "Show table statistics",
      },
    ],
  },
]

export default function DatabasesCheatsheetPage() {
  return (
    <Cheatsheet
      title="Databases Cheatsheet"
      intro="Essential database commands, concepts, and best practices for MongoDB, PostgreSQL, Redis, and more."
      sections={sections}
    />
  )
}
