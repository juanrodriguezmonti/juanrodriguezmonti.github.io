import { Metadata } from "next"
import { Cheatsheet } from "@/components/cheatsheet"

export const metadata: Metadata = {
  title: "JavaScript Cheatsheet | Juan Rodriguez Monti",
  description: "Quick reference guide for JavaScript syntax, modern features, and common patterns",
}

const sections = [
  {
    title: "Modern JavaScript",
    commands: [
      {
        command: "const { name, age } = person",
        description: "Object destructuring",
      },
      {
        command: "const [first, ...rest] = array",
        description: "Array destructuring with rest",
      },
      {
        command: "const sum = (a, b) => a + b",
        description: "Arrow function",
      },
      {
        command: "const obj = { name, age }",
        description: "Object shorthand",
      },
      {
        command: "const arr = [...oldArr, newItem]",
        description: "Spread operator",
      },
    ],
  },
  {
    title: "Array Methods",
    commands: [
      {
        command: "array.map(x => x * 2)",
        description: "Transform array elements",
      },
      {
        command: "array.filter(x => x > 0)",
        description: "Filter array elements",
      },
      {
        command: "array.reduce((acc, curr) => acc + curr, 0)",
        description: "Reduce array to single value",
      },
      {
        command: "array.find(x => x.id === id)",
        description: "Find first matching element",
      },
      {
        command: "array.some(x => x > 0)",
        description: "Check if any element matches",
      },
    ],
  },
  {
    title: "Async/Await",
    commands: [
      {
        command: "async function getData() {",
        description: "Async function declaration",
      },
      {
        command: "const data = await fetch(url)",
        description: "Await promise",
      },
      {
        command: "Promise.all([p1, p2])",
        description: "Wait for multiple promises",
      },
      {
        command: "try { await promise } catch (e) {",
        description: "Async error handling",
      },
      {
        command: "const result = await Promise.race([p1, p2])",
        description: "Race between promises",
      },
    ],
  },
  {
    title: "DOM Manipulation",
    commands: [
      {
        command: "document.querySelector('.class')",
        description: "Select element",
      },
      {
        command: "element.addEventListener('click', handler)",
        description: "Add event listener",
      },
      {
        command: "element.classList.add('class')",
        description: "Add CSS class",
      },
      {
        command: "element.setAttribute('data-id', id)",
        description: "Set element attribute",
      },
      {
        command: "element.innerHTML = '<div>content</div>'",
        description: "Set element HTML",
      },
    ],
  },
  {
    title: "Modern Features",
    commands: [
      {
        command: "const module = await import('./module.js')",
        description: "Dynamic import",
      },
      {
        command: "const map = new Map()",
        description: "Create Map",
      },
      {
        command: "const set = new Set()",
        description: "Create Set",
      },
      {
        command: "const symbol = Symbol('description')",
        description: "Create Symbol",
      },
      {
        command: "const proxy = new Proxy(target, handler)",
        description: "Create Proxy",
      },
    ],
  },
  {
    title: "Error Handling",
    commands: [
      {
        command: "try { code } catch (e) {",
        description: "Try-catch block",
      },
      {
        command: "throw new Error('message')",
        description: "Throw error",
      },
      {
        command: "Promise.reject(new Error())",
        description: "Reject promise",
      },
      {
        command: "if (!condition) throw new Error()",
        description: "Assert condition",
      },
      {
        command: "console.error('Error:', error)",
        description: "Log error",
      },
    ],
  },
]

export default function JavaScriptCheatsheetPage() {
  return (
    <Cheatsheet
      title="JavaScript Cheatsheet"
      intro="Essential JavaScript syntax, modern features, and common patterns. Quick reference for JavaScript developers."
      sections={sections}
    />
  )
}
