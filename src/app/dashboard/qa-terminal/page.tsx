"use client";

import { useState } from "react";
import QALogTerminal from "@/components/qa/qa-log-terminal";
import type { QALogEntry } from "@/components/qa/qa-log-terminal";
import { Terminal } from "lucide-react";

const INITIAL: QALogEntry[] = [
  {
    id: "sys1",
    type: "system",
    content: "Q&A Terminal initialized. AI Agent ready.",
    timestamp: new Date().toISOString(),
  },
  {
    id: "q1",
    type: "student",
    content: "What is photosynthesis?",
    studentName: "Ahmad",
    timestamp: new Date(Date.now() - 60000).toISOString(),
  },
  {
    id: "a1",
    type: "ai_response",
    content:
      "Photosynthesis is the process by which green plants convert light energy into chemical energy stored in glucose. It occurs in chloroplasts and involves light-dependent reactions (producing ATP and NADPH) and the Calvin cycle (fixing CO2 into glucose). The equation: 6CO2 + 6H2O + light \u2192 C6H12O6 + 6O2.",
    question: "What is photosynthesis?",
    studentName: "Ahmad",
    confidence: 96,
    sources: ["Biology Ch.8", "National Geographic"],
    timestamp: new Date(Date.now() - 55000).toISOString(),
  },
  {
    id: "q2",
    type: "student",
    content: "Explain Newton's Third Law",
    studentName: "Layla",
    timestamp: new Date(Date.now() - 30000).toISOString(),
  },
  {
    id: "a2",
    type: "ai_response",
    content:
      "Newton's Third Law states that for every action, there is an equal and opposite reaction. When you push against a wall, it pushes back with equal force. This principle explains rocket propulsion: expelled gas downward creates an upward reaction force.",
    question: "Explain Newton's Third Law",
    studentName: "Layla",
    confidence: 93,
    sources: ["Physics Fundamentals", "Khan Academy"],
    timestamp: new Date(Date.now() - 25000).toISOString(),
  },
];

export default function QATerminalPage() {
  const [entries, setEntries] = useState<QALogEntry[]>(INITIAL);
  const [sending, setSending] = useState(false);

  const handleSend = async (message: string) => {
    if (!message.trim()) return;

    // Add student entry
    const studentEntry: QALogEntry = {
      id: `q_${Date.now()}`,
      type: "student",
      content: message,
      studentName: "You",
      timestamp: new Date().toISOString(),
    };

    setEntries((prev) => [...prev, studentEntry]);
    setSending(true);

    try {
      const response = await fetch("/api/qa-terminal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: message }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to get AI response");
      }

      const aiEntry: QALogEntry = {
        id: `a_${Date.now()}`,
        type: "ai_response",
        content: result.data?.answer || result.data?.content || result.answer || result.content || "No response generated.",
        question: message,
        studentName: "You",
        confidence: result.data?.confidence ?? result.confidence ?? 85,
        sources: result.data?.sources ?? result.sources ?? [],
        timestamp: new Date().toISOString(),
      };

      setEntries((prev) => [...prev, aiEntry]);
    } catch {
      // Mock fallback response
      const fallbackEntry: QALogEntry = {
        id: `a_fallback_${Date.now()}`,
        type: "ai_response",
        content: `This is a simulated AI response for: "${message}". In a production environment, the AI agent would provide a comprehensive, curriculum-aligned answer with source citations and confidence scoring.`,
        question: message,
        studentName: "You",
        confidence: 72,
        sources: ["Fallback Source"],
        timestamp: new Date().toISOString(),
      };

      setEntries((prev) => [...prev, fallbackEntry]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
            <Terminal className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Q&A Terminal</h1>
            <p className="text-slate-400 text-sm">
              AI-powered student Q&A with real-time response logging
            </p>
          </div>
        </div>

        {/* Status Bar */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
            <span className="text-xs font-medium text-emerald-400">ONLINE</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 border border-slate-700">
            <span className="text-xs font-medium text-slate-400">
              AI Agent v1.0
            </span>
          </div>
        </div>
      </div>

      {/* Terminal */}
      <QALogTerminal
        entries={entries}
        onSend={handleSend}
        sending={sending}
        className="min-h-[520px]"
      />
    </div>
  );
}