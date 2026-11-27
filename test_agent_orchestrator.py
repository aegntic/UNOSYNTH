#!/usr/bin/env python3
"""Smoke test for ai-agents/agent_orchestrator.py.

The module lives in a directory whose name contains a hyphen, so it cannot be
imported as a package and is loaded from its path instead.

Run with: python3 -m unittest
"""

import asyncio
import importlib.util
from pathlib import Path
import unittest

MODULE_PATH = Path(__file__).parent / "ai-agents" / "agent_orchestrator.py"


def load_agent_orchestrator():
    spec = importlib.util.spec_from_file_location("agent_orchestrator", MODULE_PATH)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class MultiAgentOrchestratorTest(unittest.TestCase):
    def test_solve_complex_problem_runs_every_phase(self):
        agent_orchestrator = load_agent_orchestrator()
        orchestrator = agent_orchestrator.MultiAgentOrchestrator()
        for role in agent_orchestrator.AgentRole:
            orchestrator.register_agent(role, [])

        problem = "How can we accelerate the transition to renewable energy?"
        solution = asyncio.run(orchestrator.solve_complex_problem(problem))

        self.assertEqual(
            sorted(solution),
            sorted(["problem", "research_findings", "synthesis_insights", "validation", "innovation"]),
        )
        self.assertEqual(solution["problem"], problem)
        self.assertEqual(solution["research_findings"]["role"], "researcher")
        self.assertEqual(solution["synthesis_insights"]["role"], "synthesizer")
        self.assertEqual(solution["validation"]["role"], "validator")
        self.assertEqual(solution["innovation"]["role"], "innovator")
        self.assertEqual(orchestrator.workflow_history, [solution])


if __name__ == "__main__":
    unittest.main()
