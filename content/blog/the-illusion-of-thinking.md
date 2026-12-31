---
title: "The Illusion of Thinking: A Deep Dive into Large Reasoning Models"
description: "What Apple's study on Large Reasoning Models found, where they collapse, and what its critics answered."
date: "2025-06-16"
updated: "2026-12-31"
---

A study published in June 2025 by a research team at Apple looks into one of the most promoted ideas in artificial intelligence: Large Reasoning Models (LRMs), which write a long chain of thought before answering. It's titled [*The Illusion of Thinking: Understanding the Strengths and Limitations of Reasoning Models via the Lens of Problem Complexity*](https://arxiv.org/abs/2506.06941), and its authors are Parshin Shojaee, Iman Mirzadeh, Keivan Alizadeh, Maxwell Horton, Samy Bengio, and Mehrdad Farajtabar.

The paper questions whether models such as OpenAI's o3-mini, DeepSeek-R1 and Claude 3.7 Sonnet Thinking really "reason". It also started a debate about whether the experiments prove that much. This article covers both sides.

## A New Way to Test Reasoning

Traditional tests for LRMs, like MATH-500 or AIME, focus on the accuracy of the final answer, and that has two problems. The model may have seen similar exercises during training, and the result says little about how it got there. The Apple team used four puzzles instead: **Tower of Hanoi**, **Checker Jumping**, **River Crossing**, and **Blocks World**. In all of them the difficulty can be increased step by step, by adding disks, checkers, people or blocks, while the rules stay the same.

A simulator checks every move. That lets the researchers see exactly where a solution breaks, and compare the final answer with the reasoning that led to it.

## Three Regimes of Reasoning

The study compares each reasoning model with its standard version and finds three regimes:

1. **Low complexity: standard LLMs do better.** On simple puzzles, models without extended thinking are as accurate or more, and use far fewer tokens. LRMs tend to "overthink": they find the right solution early and keep exploring wrong ones.

2. **Medium complexity: LRMs have the advantage.** As puzzles get harder, a long chain of thought starts to pay off, and the gap between both kinds of model grows.

3. **High complexity: both collapse.** Past a certain threshold, accuracy falls to zero. The most striking part is that LRMs also reduce their reasoning effort at that point: they spend fewer tokens, although they still have budget left.

## Other Findings

**Giving them the algorithm didn't help.** The researchers included the Tower of Hanoi algorithm in the prompt, so the model only had to execute it. The collapse came at about the same point. This suggests that the problem isn't only finding a strategy, but following one for many steps without making a mistake.

**Performance depends on the puzzle, not only on its length.** On Tower of Hanoi with 10 disks, Claude 3.7 Sonnet Thinking made around 100 correct moves before its first error. On River Crossing with three pairs, which needs only 11 moves, it failed after about four. The authors suspect that River Crossing is less common on the web, so the models saw fewer examples of it during training.

## What Its Critics Answered

Within days, Alex Lawsen published a reply titled [*The Illusion of the Illusion of Thinking*](https://arxiv.org/abs/2506.09250). It makes three objections:

- **Output limits.** The solution of Tower of Hanoi doubles in length with every disk: 1,023 moves for 10 disks, and 32,767 for 15. In some answers, the models say they stop to avoid writing such a long list. Counting that as a reasoning failure mixes up two things.
- **Impossible puzzles.** River Crossing with six or more pairs and a boat for three has no solution. The models got a zero for not solving something that can't be solved.
- **The format of the answer.** When asked for a program that generates the moves, instead of the full list, the models did well on sizes where they had supposedly collapsed.

The reply has weak points too. It's a short text with preliminary tests, and writing the well-known recursive solution of Tower of Hanoi isn't the same as executing it.

A later replication, [*Rethinking the Illusion of Thinking*](https://arxiv.org/abs/2507.01231), landed in the middle. It confirmed that some River Crossing configurations were impossible, and that on the solvable ones the models did much better than reported. But it also found that they still stumble on Tower of Hanoi at around eight disks, even when they solve it in steps and the output limit isn't the issue.

## What This Means in Practice

The original headline, that reasoning is an illusion, goes further than the evidence. The more modest conclusion survives, and it's the useful one if you build with these models:

- **More thinking isn't always better.** For simple tasks, a standard model can be cheaper and just as good.
- **Long sequences of exact steps are risky.** If a task needs hundreds of them, ask the model to write code that does it, and run the code.
- **Verify the result.** A simulator, a test or a validator catches the error that a convincing explanation hides.
- **Test with your own problem at its real size.** Doing well on small cases says little about large ones.

## Looking Forward

The best contribution of the paper may be its method: puzzles with adjustable difficulty and a simulator that checks each step say more than another benchmark that may already be in the training data. The debate that followed left an equally good lesson, which is that the test has to be checked with the same care as the model.
