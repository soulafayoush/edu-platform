/* ==================================================================
   Mock Code Review Data
   ──────────────────────
   Pre-built realistic review reports for demo mode.
   The AI service returns these when OPENAI_API_KEY is missing.

   Includes 3 mock submissions (different students, different code
   quality levels) and a helper to generate a mock report from any
   submitted code using regex heuristics.
   ================================================================== */

import type {
  CodeReviewReport,
  Finding,
  CategoryScore,
} from "@/server/validations/code-review.validation";

/* ------------------------------------------------------------------ */
/*  Helper: compute a grade letter from numeric score                  */
/* ------------------------------------------------------------------ */

function scoreToGrade(score: number): "A+" | "A" | "A-" | "B+" | "B" | "B-" | "C+" | "C" | "C-" | "D" | "F" {
  if (score >= 97) return "A+";
  if (score >= 93) return "A";
  if (score >= 88) return "A-";
  if (score >= 83) return "B+";
  if (score >= 78) return "B";
  if (score >= 73) return "B-";
  if (score >= 68) return "C+";
  if (score >= 63) return "C";
  if (score >= 58) return "C-";
  if (score >= 50) return "D";
  return "F";
}

/* ------------------------------------------------------------------ */
/*  Helper: heuristic mock report from raw code                        */
/* ------------------------------------------------------------------ */

function detectIssues(code: string, language: string): {
  findings: Finding[];
  categoryScores: CategoryScore[];
  strengths: string[];
  improvements: string[];
} {
  const findings: Finding[] = [];
  const strengths: string[] = [];
  const improvements: string[] = [];

  const hasTypeScript = language === "typescript" || language === "tsx" || language === "nextjs";
  const hasJsx = language === "react" || language === "nextjs" || language === "tsx" || language === "jsx";

  let cleanCodeScore = 75;
  let perfScore = 70;
  let a11yScore = 60;
  let securityScore = 80;
  let bestPracticeScore = 72;

  // ── Clean Code heuristics ──
  if (/console\.(log|warn|error)/.test(code)) {
    findings.push({
      title: "Console statements in production code",
      description: "Console.log() calls should be removed or guarded before deployment. They can leak sensitive data in browser environments and clutter the developer console in production builds.",
      category: "clean-code",
      severity: "warning",
      lineNumber: (code.match(/console\.(log|warn|error)/g) || []).length > 3 ? null : (code.split("\n").findIndex(l => /console\.(log|warn|error)/.test(l)) + 1),
      suggestion: "Use a dedicated logging utility with environment checks, or remove console statements entirely in production builds.",
      codeBefore: 'console.log("data:", userData);',
      codeAfter: 'if (process.env.NODE_ENV === "development") {\n  logger.debug("data:", userData);\n}',
    });
    cleanCodeScore -= 8;
    improvements.push("Remove or guard console statements for production readiness");
  }

  if (/var\s/.test(code)) {
    findings.push({
      title: "Use const/let instead of var",
      description: "The var keyword has function-level scoping which can lead to unexpected behavior. Modern JavaScript/TypeScript should use const for values that don't change and let for those that do.",
      category: "best-practices",
      severity: "warning",
      lineNumber: code.split("\n").findIndex(l => /\bvar\s/.test(l)) + 1,
      suggestion: "Replace all var declarations with const (preferred) or let (when reassignment is needed).",
      codeBefore: "var count = 0;",
      codeAfter: "const count = 0;",
    });
    bestPracticeScore -= 10;
  }

  if (code.split("\n").some(l => l.length > 120)) {
    findings.push({
      title: "Lines exceeding 120 characters",
      description: "Long lines reduce readability, especially in code review tools and on smaller screens. Keeping lines under 120 characters (ideally 80) improves maintainability and makes diff reviews easier.",
      category: "clean-code",
      severity: "info",
      lineNumber: code.split("\n").findIndex(l => l.length > 120) + 1,
      suggestion: "Break long lines into multiple statements, use template literals, or extract intermediate variables.",
    });
    cleanCodeScore -= 5;
  }

  // ── Performance heuristics ──
  if (hasJsx && /\.map\(/.test(code) && !/useMemo/.test(code) && !/memo\(/.test(code)) {
    findings.push({
      title: "Consider memoization for list rendering",
      description: "The .map() method is used to render a list but no memoization is detected. For lists that don't change frequently, wrapping items with React.memo() can prevent unnecessary re-renders and improve performance, especially with large datasets.",
      category: "performance",
      severity: "warning",
      lineNumber: code.split("\n").findIndex(l => /\.map\(/.test(l)) + 1,
      suggestion: "Wrap the mapped component in React.memo() and use useMemo() for the list data if it's derived from expensive computation.",
      codeBefore: "items.map((item) => <ItemCard key={item.id} data={item} />)",
      codeAfter: "items.map((item) => (\n  <MemoizedItemCard key={item.id} data={item} />\n))",
    });
    perfScore -= 12;
    improvements.push("Add memoization to list rendering for better render performance");
  }

  if (/useEffect\(/.test(code) && !/\/\*\s*\[/.test(code) && !/\[.*\]\s*\)/.test(code.split("useEffect(")[1]?.split(")")[0] || "")) {
    // Check for missing dependency array
    const useEffectBlock = code.match(/useEffect\(\s*\(\)\s*=>\s*\{/);
    if (useEffectBlock) {
      const afterMatch = code.slice(useEffectBlock.index!);
      if (afterMatch.split("\n").slice(0, 15).join("\n").includes("}, [])") === false &&
          afterMatch.split("\n").slice(0, 15).join("\n").includes("}, [") === false) {
        findings.push({
          title: "useEffect may be missing dependency array",
          description: "React's useEffect without a dependency array runs after every render, which can cause infinite loops, unnecessary API calls, and degraded performance. Always specify dependencies explicitly.",
          category: "performance",
          severity: "critical",
          lineNumber: code.split("\n").findIndex(l => /useEffect\(/.test(l)) + 1,
          suggestion: "Add a dependency array as the second argument. Use an empty array [] for mount-only effects, or list all external values used inside the effect.",
          codeBefore: "useEffect(() => {\n  fetchData();\n});",
          codeAfter: "useEffect(() => {\n  fetchData();\n}, []); // mount-only",
        });
        perfScore -= 18;
      }
    }
  }

  if (hasJsx && /onClick=\{/.test(code) && !/useCallback/.test(code)) {
    findings.push({
      title: "Inline event handlers not memoized",
      description: "Inline arrow functions in JSX event handlers create new function references on every render, which can trigger unnecessary re-renders of child components that receive these callbacks as props.",
      category: "performance",
      severity: "info",
      lineNumber: code.split("\n").findIndex(l => /onClick=\{/.test(l)) + 1,
      suggestion: "Wrap event handlers with useCallback() when passing them to child components.",
    });
    perfScore -= 5;
  }

  // ── Accessibility heuristics ──
  if (hasJsx && /<img\s/.test(code) && !/alt=/.test(code)) {
    findings.push({
      title: "Image elements missing alt attribute",
      description: "All <img> elements must have an alt attribute for screen reader accessibility. Without it, visually impaired users cannot understand the image content. Use descriptive alt text for meaningful images and alt=\"\" for decorative ones.",
      category: "accessibility",
      severity: "critical",
      lineNumber: code.split("\n").findIndex(l => /<img\s/.test(l)) + 1,
      suggestion: 'Add a descriptive alt attribute to every <img> element. For decorative images, use an empty string alt="".',
      codeBefore: '<img src="/hero.png" className="w-full" />',
      codeAfter: '<img src="/hero.png" alt="Hero banner showing students collaborating" className="w-full" />',
    });
    a11yScore -= 20;
    improvements.push("Add alt attributes to all image elements for screen reader support");
  }

  if (hasJsx && /<button/.test(code) && !/aria-/.test(code) && !/<button[^>]*>[^<]+<\/button>/.test(code)) {
    findings.push({
      title: "Button may lack accessible label",
      description: "Buttons that contain only icons or no visible text content need an aria-label for screen reader users. A button without any accessible name is essentially invisible to assistive technology.",
      category: "accessibility",
      severity: "warning",
      lineNumber: code.split("\n").findIndex(l => /<button/.test(l)) + 1,
      suggestion: 'Add aria-label="Description of button action" to icon-only buttons.',
    });
    a11yScore -= 10;
  }

  if (hasJsx && /<div\s+onClick/.test(code)) {
    findings.push({
      title: "Using <div> as interactive element",
      description: "A <div> with onClick is not accessible by default. It lacks keyboard support, focus management, and screen reader semantics. Use a <button> or add appropriate ARIA roles and keyboard event handlers.",
      category: "accessibility",
      severity: "warning",
      lineNumber: code.split("\n").findIndex(l => /<div\s+onClick/.test(l)) + 1,
      suggestion: "Replace with <button> or <a> element, or add role=\"button\", tabIndex={0}, and onKeyDown handler for Enter/Space.",
      codeBefore: '<div onClick={handleClick} className="card">Click me</div>',
      codeAfter: '<button onClick={handleClick} className="card">Click me</button>',
    });
    a11yScore -= 12;
    improvements.push("Replace clickable divs with semantic button elements");
  }

  // ── Security heuristics ──
  if (/dangerouslySetInnerHTML/.test(code)) {
    findings.push({
      title: "dangerouslySetInnerHTML detected",
      description: "Using dangerouslySetInnerHTML opens the door to Cross-Site Scripting (XSS) attacks if the HTML content is not properly sanitized. This is one of the most common security vulnerabilities in React applications.",
      category: "security",
      severity: "critical",
      lineNumber: code.split("\n").findIndex(l => /dangerouslySetInnerHTML/.test(l)) + 1,
      suggestion: "Sanitize the HTML with a library like DOMPurify before passing it, or use a safer alternative like react-markdown for rendering rich content.",
      codeBefore: '<div dangerouslySetInnerHTML={{ __html: userInput }} />',
      codeAfter: 'import DOMPurify from "dompurify";\n<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(userInput) }} />',
    });
    securityScore -= 25;
  }

  if (/eval\(/.test(code)) {
    findings.push({
      title: "eval() usage detected — security risk",
      description: "The eval() function executes arbitrary JavaScript code, making it extremely dangerous if used with user-provided input. It can lead to code injection attacks and is also a significant performance concern.",
      category: "security",
      severity: "critical",
      lineNumber: code.split("\n").findIndex(l => /eval\(/.test(l)) + 1,
      suggestion: "Never use eval(). If you need to parse JSON, use JSON.parse(). If you need dynamic code execution, use a sandboxed environment.",
    });
    securityScore -= 30;
  }

  if (/innerHTML/.test(code)) {
    findings.push({
      title: "Direct innerHTML assignment",
      description: "Directly setting innerHTML can introduce XSS vulnerabilities. Always sanitize the content before inserting it into the DOM.",
      category: "security",
      severity: "critical",
      lineNumber: code.split("\n").findIndex(l => /innerHTML/.test(l)) + 1,
      suggestion: "Use textContent for plain text or DOMPurify.sanitize() for HTML content.",
    });
    securityScore -= 20;
  }

  // ── Best Practices ──
  if (hasTypeScript && /:\s*any\b/.test(code)) {
    findings.push({
      title: "Usage of 'any' type detected",
      description: "Using 'any' disables TypeScript's type checking entirely, defeating the purpose of using TypeScript. It hides potential bugs and makes refactoring unsafe. Use specific types, unknown, or generics instead.",
      category: "best-practices",
      severity: "warning",
      lineNumber: code.split("\n").findIndex(l => /:\s*any\b/.test(l)) + 1,
      suggestion: "Replace 'any' with the correct type, 'unknown' if the type is truly unknown, or a generic type parameter.",
      codeBefore: "const data: any = fetchData();",
      codeAfter: "const data: UserData = fetchData();",
    });
    bestPracticeScore -= 12;
  }

  if (hasJsx && /useState\(/.test(code) && !/interface\s|type\s/.test(code)) {
    findings.push({
      title: "Complex state without TypeScript interfaces",
      description: "When using useState with objects or complex data, defining explicit TypeScript interfaces improves code documentation, catches errors at compile time, and enables better IDE autocomplete.",
      category: "best-practices",
      severity: "info",
      lineNumber: code.split("\n").findIndex(l => /useState\(/.test(l)) + 1,
      suggestion: "Define and export TypeScript interfaces for all complex state shapes and component props.",
    });
    bestPracticeScore -= 5;
  }

  // ── Strengths (what went well) ──
  if (hasTypeScript) strengths.push("Good use of TypeScript for type safety");
  if (/useMemo|useCallback/.test(code)) strengths.push("Appropriate use of React optimization hooks");
  if (/async|await/.test(code)) strengths.push("Clean async/await pattern usage");
  if (/error|Error/.test(code) && /catch|try/.test(code)) strengths.push("Error handling is present");
  if (/\.test\(|\.map\(|\.filter\(/.test(code)) strengths.push("Good use of array methods for data transformation");
  if (strengths.length === 0) strengths.push("Code is functional and achieves its intended purpose");
  if (improvements.length === 0) improvements.push("Continue following current patterns and conventions");

  // ── Clamp scores ──
  cleanCodeScore = Math.max(20, Math.min(100, cleanCodeScore));
  perfScore = Math.max(20, Math.min(100, perfScore));
  a11yScore = Math.max(20, Math.min(100, a11yScore));
  securityScore = Math.max(20, Math.min(100, securityScore));
  bestPracticeScore = Math.max(20, Math.min(100, bestPracticeScore));

  const categoryScores: CategoryScore[] = [
    { category: "clean-code", score: cleanCodeScore, label: "Clean Code", findingsCount: findings.filter(f => f.category === "clean-code").length },
    { category: "performance", score: perfScore, label: "Performance", findingsCount: findings.filter(f => f.category === "performance").length },
    { category: "accessibility", score: a11yScore, label: "Accessibility", findingsCount: findings.filter(f => f.category === "accessibility").length },
    { category: "security", score: securityScore, label: "Security", findingsCount: findings.filter(f => f.category === "security").length },
    { category: "best-practices", score: bestPracticeScore, label: "Best Practices", findingsCount: findings.filter(f => f.category === "best-practices").length },
  ];

  if (findings.length === 0) {
    findings.push({
      title: "No critical issues found",
      description: "The code follows most best practices. A few minor suggestions for polish are included below to take this from good to excellent.",
      category: "clean-code",
      severity: "success",
      lineNumber: null,
      suggestion: "Consider adding JSDoc comments to exported functions for better team documentation.",
    });
    categoryScores[0].findingsCount = 1;
  }

  return { findings, categoryScores, strengths, improvements };
}

/* ------------------------------------------------------------------ */
/*  Generate mock report from arbitrary code                            */
/* ------------------------------------------------------------------ */

export function generateMockReport(
  code: string,
  language: string,
  studentName: string,
): CodeReviewReport {
  const { findings, categoryScores, strengths, improvements } = detectIssues(code, language);

  const overallScore = Math.round(
    categoryScores.reduce((s, c) => s + c.score, 0) / categoryScores.length
  );

  const criticalCount = findings.filter(f => f.severity === "critical").length;
  const warningCount = findings.filter(f => f.severity === "warning").length;

  const summarySuffix = criticalCount > 0
    ? `However, ${criticalCount} critical issue(s) require immediate attention before this code can be considered production-ready.`
    : warningCount > 0
      ? `The code demonstrates solid understanding but has ${warningCount} area(s) that could benefit from refinement.`
      : "The code demonstrates strong command of React/Next.js patterns with minimal issues identified.";

  return {
    submissionId: `mock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    overallScore,
    grade: scoreToGrade(overallScore),
    categoryScores,
    findings,
    summary: `Review of ${studentName}'s ${language.toUpperCase()} submission. Overall score: ${overallScore}/100 (${scoreToGrade(overallScore)}). ${strengths.length} strength(s) identified across ${categoryScores.length} categories. ${summarySuffix}`,
    strengths: strengths.slice(0, 5),
    improvements: improvements.slice(0, 5),
    instructorNote: overallScore < 60
      ? "This student may benefit from a 1-on-1 session focusing on the critical issues flagged. Consider recommending the accessibility and performance documentation on react.dev."
      : "Solid submission. The identified improvements are growth opportunities rather than fundamental gaps.",
    reviewedAt: new Date().toISOString(),
  };
}

/* ------------------------------------------------------------------ */
/*  Pre-built mock submissions (for the pending reviews queue)         */
/* ------------------------------------------------------------------ */

export interface MockSubmission {
  id: string;
  studentName: string;
  assignmentTitle: string;
  language: string;
  codeSnippet: string;     // first 80 chars for preview
  status: "reviewing" | "pending_approval" | "approved" | "rejected" | "revision_requested";
  submittedAt: string;
  report: CodeReviewReport | null;
}

const STUDENT_CODE_SNIPPETS = {
  good: `import React, { useState, useEffect, useMemo } from 'react';

interface UserCardProps {
  userId: string;
  onEdit: (id: string) => void;
}

export default function UserCard({ userId, onEdit }: UserCardProps) {
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await fetch(\\\`/api/users/\\\${userId}\\\`);
        const data = await response.json();
        setUser(data);
      } catch (error) {
        if (error instanceof Error) {
          console.error('Failed to fetch user:', error.message);
        }
      } finally {
        setIsLoading(false);
      }
    }
    fetchUser();
  }, [userId]);

  const displayName = useMemo(() => {
    if (!user) return 'Loading...';
    return \\\`\\\${user.firstName} \\\${user.lastName}\\\`;
  }, [user]);

  if (isLoading) {
    return <div className="animate-pulse h-20 bg-slate-100 rounded" aria-busy="true" />;
  }

  return (
    <article className="p-4 border rounded-lg" role="listitem">
      <h3>{displayName}</h3>
      <p>{user?.email}</p>
      <button onClick={() => onEdit(userId)} aria-label={\\\`Edit \\\${displayName}\\\`}>
        Edit Profile
      </button>
    </article>
  );
}`,

  medium: `import React, { useState, useEffect } from 'react';

export default function ProductList() {
  var [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => setProducts(data));
  });

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div onClick={() => setSearch('')} className="search-clear">Clear</div>
      <img src="/banner.png" className="w-full" />
      {filtered.map((product: any) => (
        <div key={product.id} className="product-card">
          <h3>{product.name}</h3>
          <p>Price: {product.price}</p>
          <button onClick={() => console.log(product)}>View Details</button>
        </div>
      ))}
    </div>
  );
}`,

  poor: `import React from 'react';

function Dashboard(props) {
  const data = eval(props.dataString);
  document.getElementById('output').innerHTML = data;

  return (
    <div>
      <div onClick={props.onRefresh} className="refresh-btn">Refresh</div>
      <div dangerouslySetInnerHTML={{ __html: props.rawHtml }}></div>
      <img src={props.heroImage} />
      <button className={props.active ? "btn-active" : "btn"}>
        {props.active ? "Active" : "Inactive"}
      </button>
    </div>
  );
}

export default Dashboard;`,
};

function buildMockSubmission(
  id: string,
  student: string,
  title: string,
  lang: string,
  codeKey: "good" | "medium" | "poor",
  status: MockSubmission["status"],
  hoursAgo: number,
): MockSubmission {
  const code = STUDENT_CODE_SNIPPETS[codeKey];
  const report = generateMockReport(code, lang, student);
  return {
    id,
    studentName: student,
    assignmentTitle: title,
    language: lang,
    codeSnippet: code.slice(0, 80) + "...",
    status,
    submittedAt: new Date(Date.now() - hoursAgo * 3600_000).toISOString(),
    report: status === "reviewing" ? null : report,
  };
}

export const MOCK_SUBMISSIONS: MockSubmission[] = [
  buildMockSubmission("sub_001", "Ahmad Al-Rashid", "User Profile Card Component", "react", "good", "pending_approval", 1),
  buildMockSubmission("sub_002", "Layla Hassan", "Product Listing Page", "nextjs", "medium", "pending_approval", 2),
  buildMockSubmission("sub_003", "Omar Khalil", "Dashboard Widget", "jsx", "poor", "approved", 5),
  buildMockSubmission("sub_004", "Fatima Nour", "Data Fetch Hook", "typescript", "good", "reviewing", 0.2),
  buildMockSubmission("sub_005", "Yusuf Mansour", "Search Filter Component", "tsx", "medium", "rejected", 8),
  buildMockSubmission("sub_006", "Sara Ibrahim", "Navigation Sidebar", "nextjs", "medium", "revision_requested", 12),
  buildMockSubmission("sub_007", "Khalid Amin", "Form Validation Module", "typescript", "good", "approved", 24),
  buildMockSubmission("sub_008", "Noor Al-Din", "Image Gallery Grid", "react", "poor", "pending_approval", 0.5),
];