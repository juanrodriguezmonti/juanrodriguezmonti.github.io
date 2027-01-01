---
title: "How LLMs Work: From Predicting the Next Token to Solving Hard Math"
description: "A developer's tour of large language models as they stand in 2026: tokens, attention, training, reasoning, verification, and what it means to say they understand."
date: "2026-12-31"
excerpt: "A program that only predicts the next token can now work through research mathematics. Here is the mechanism, piece by piece, including the places where it breaks."
---

## The puzzle

A large language model does one thing. It reads a sequence of text and produces a probability for every possible next piece of it. Pick a piece, add it to the end, run the model again. Everything you have seen a chatbot do comes out of that loop.

Now set it beside what these systems have been reported to do. In July 2025 two of them reached gold-medal level at the International Mathematical Olympiad (IMO), the best known mathematics competition for high school students. Each solved five of the six problems, for 35 points out of 42, writing proofs in ordinary language. Google DeepMind's result was [graded by the IMO coordinators](https://arxiv.org/abs/2606.08728); OpenAI's was [graded by former IMO medalists](https://arxiv.org/abs/2611.29811) outside the official process.

In 2026 the frontier moved from competitions to research, and the claims became harder to sort. Developers reported perfect 42/42 scores on that year's IMO. Those are mostly their own reports, and one team that [compared them](https://arxiv.org/abs/2612.17241) found little that an outsider could inspect in several. The same team released a much smaller open model before the exam, had an experienced human grade it, and reported 21/42: less spectacular and far more checkable.

In research mathematics, the best documented case is from May. An internal OpenAI model produced a disproof of a conjecture that Paul Erdős posed in 1946, about how many pairs of points in the plane can sit exactly one unit apart. Nine mathematicians [checked and rewrote the argument](https://arxiv.org/abs/2605.20695) and published it under their own names with commentary. Later in the year the announcements grew much larger, up to a [claimed proof of the Riemann hypothesis](https://arxiv.org/abs/2612.08225) in November, found by a mathematician working with a model and written in Lean, a language in which a computer checks every step. The machine check passes. As of 18 December, the human review of what was proved and how had barely started, so read it as a claim.

There is a sober counterweight. In December 2025 a Google DeepMind team [ran its math agent on 700 open Erdős problems](https://arxiv.org/abs/2601.22401), and humans graded 200 of the answers that had survived an automatic filter. Of those, 137 were fundamentally flawed, 63 were technically correct, and only 13 (6.5%) solved the problem that was actually meant. Of those 13, five were apparently new solutions; the other eight turned out to be in the literature already.

This kind of system has also failed at things that look trivial. In a 2024 study, adding one irrelevant sentence to grade school arithmetic problems [cut accuracy by as much as 65%](https://arxiv.org/abs/2410.05229). In 2023, GPT-4 could often say who a celebrity's mother was and then [fail to say who her son was](https://arxiv.org/abs/2309.12288). Newer models do better on many such tests, but the pattern of brilliant here, clumsy there has not gone away.

The same mechanism has to explain both facts. Here is the answer we will build.

First, predicting text well forces a network to grow internal machinery that represents things and computes with them. Second, producing one token involves a fixed amount of computation, but a model that writes its intermediate steps can read them back, so the page becomes working memory and it gets as many passes as it needs. Third, reinforcement learning on problems whose answers can be checked teaches it which steps are worth writing: try, check, back up. Fourth, search, tools and verifiers wrapped around the model turn a good but unreliable proposer into something you can depend on.

First, the machine.

## The whole machine in one picture

Text goes in. A tokenizer cuts it into pieces called tokens, each with an integer ID. Each ID is turned into a long list of numbers, a vector. The vectors pass through a stack of identical-looking layers. Each layer has two parts: **attention**, which lets positions in the text exchange information, and an **MLP** (multi-layer perceptron, a small ordinary neural network), which processes each position on its own. After the last layer, the vector at the final position is converted into a score for every token in the vocabulary, the scores become probabilities, and one token is chosen. It is appended to the text and the whole thing runs again.

<LlmLoop />

One run of that loop passes through these stages.

<LlmPipeline />

Three different things hide under the word "model", and keeping them apart removes a lot of confusion.

The **architecture** is the code that says which numbers to multiply with which. It is small. Meta's reference implementation of the Llama 3 model is [about 300 lines of Python](https://github.com/meta-llama/llama3/blob/main/llama/model.py).

The **weights**, also called parameters, are the numbers being multiplied. They are learned during training and then frozen. There are a lot of them. Llama 3's largest model has [405 billion, in 126 layers](https://arxiv.org/abs/2407.21783), with vectors of 16,384 numbers. DeepSeek-V3 has [671 billion in 61 layers](https://arxiv.org/abs/2412.19437). DeepSeek-V4-Pro, released in April 2026, has [1.6 trillion](https://arxiv.org/abs/2606.19348). Those are open-weight models whose developers published technical reports, which is why we can quote them.

The **context** is the text the model can see right now: your question, any documents you attached, and everything it has written so far. For DeepSeek-V4 it can reach [a million tokens](https://arxiv.org/abs/2606.19348). The context changes with every step; the weights do not change while you use the model.

There is no module for arithmetic, no table of facts, no grammar, no planner. Nobody wrote code that adds numbers. Whatever the model can do beyond shuffling vectors lives in the weights, and the weights were found by an automatic optimization process. That is why we have to study these systems partly the way biologists study organisms.

Some odd behaviour starts before any layer runs.

## Tokens: the model doesn't see letters

Reading one character at a time would make sequences very long, and attention gets expensive quickly with length. Reading whole words would make any word missing from the list, such as a typo, unreadable. The usual compromise is **subword tokens**: frequent words get a token of their own, rarer words are built from fragments. The standard technique, byte pair encoding, [was adapted from data compression](https://arxiv.org/abs/1508.07909). It starts from single characters and repeatedly merges the most frequent adjacent pair. Llama 3 uses a [vocabulary of 128,000 tokens](https://arxiv.org/abs/2407.21783).

<LlmBpe />

Here is what a real tokenizer does. These splits come from `o200k_base`, the encoding OpenAI's [tiktoken library](https://github.com/openai/tiktoken/blob/main/tiktoken/model.py) assigns to several of its models. The vertical bars mark token boundaries, and `·` marks a space.

| Text | Tokens |
|---|---|
| `strawberry` | `st` \| `raw` \| `berry` |
| `·strawberry` | `·strawberry` |
| `Strawberry` | `Str` \| `aw` \| `berry` |
| `unbelievably` | `un` \| `bel` \| `ievably` |
| `347 + 589 =` | `347` \| `·+` \| `·` \| `589` \| `·=` |
| `1234567891011` | `123` \| `456` \| `789` \| `101` \| `1` |

The same word becomes three tokens at the start of a string and one token after a space. Capitalizing it changes the split again. The model receives the ID numbers of these pieces, not their letters. When you ask how many r's are in "strawberry", the letters are not on the page it reads. It has to know, from training, how each token is spelled, and then count across tokens. It often can, by recalling the spelling more than by looking at it.

Digits are similar. This tokenizer groups them in threes from the left, so in a long number the groups do not line up with thousands, and two numbers of different length get cut in different places. It is not the representation you would choose for arithmetic.

So the input is a list of integers. An integer ID carries no meaning at all: token 30 is not "closer" to token 31 than to token 90,000. The next step has to create meaning out of nothing but a label.

## Meaning as position

The first thing the model does with a token ID is look it up in a large table. Each row of the table is a vector of thousands of numbers. That vector is the token's **embedding**, and its values are ordinary weights, learned like all the others.

Why a vector? Because a vector is a position, and positions can be near or far in many ways at once. Picture a map with two axes. You could place cities so that nearby points are similar cities. With thousands of axes you have room to encode that a word is a noun, refers to an animal, is plural, is informal, appears in legal writing, and much more, all at the same time.

The useful intuition is that **directions carry meaning**. If moving along some direction turns representations of things in the present into the past, then that direction behaves like a feature, "tense", that later layers can read by measuring how far a vector points along it. Reading a feature this way is a dot product: multiply the two vectors element by element and add up. There is [a body of work](https://arxiv.org/abs/2311.03658) supporting the idea that many concepts are represented roughly linearly like this.

The limit of the map picture is that nobody chose the axes, and single coordinates usually mean nothing. There is also a capacity problem. A model needs to represent far more distinct features than it has numbers in a vector. In small controlled networks, researchers showed that training will [pack more features than there are dimensions](https://arxiv.org/abs/2209.10652) by giving them directions that are almost, but not exactly, at right angles. This is called **superposition**. It works when only a few features are active at once, so the interference between them stays small. It also explains why one neuron rarely tells you much: it takes part in several unrelated features.

The embedding table has one row per token, so at this stage "bank" has the same vector in "river bank" and "bank loan". The word "it" has one vector no matter what it refers to. Position in the sentence is not in there either, so models add or mix in information about order. To mean anything specific, each vector must be rewritten in the light of its neighbours. That is the job of attention.

<LlmMeaning />

## Attention: how tokens look at each other

Take a sentence: *The trophy doesn't fit in the suitcase because it is too big.* What is too big? The trophy. Change the last word to *small* and the answer becomes the suitcase. The grammar is identical. To get it right you have to connect three things that are far apart, and know something about objects going inside other objects.

Attention is the mechanism that moves information between positions. At each position the model computes three vectors from the current representation, each by multiplying with a learned matrix. The **query** says what this position is looking for. The **key** says what this position has to offer. The **value** is the content it will hand over if selected.

Think of a dictionary lookup that is soft. In a normal lookup your query matches one key exactly and you get its value. Here your query is compared with every key, each comparison gives a score, the scores are turned into weights that add up to one, and you get back a weighted mix of all the values. A pronoun's query might match the keys of nouns that could be its referent, and it would then absorb some of their content.

<LlmQkv />

In words, the formula says: compare each query with each key by dot product, scale the result down so the numbers stay in a comfortable range, turn each row of scores into weights with the softmax function (explained two sections from now), and use the weights to average the values. Q, K and V are the queries, keys and values of all positions stacked into tables, and d_k is the length of a key. This is how it appears in the [2017 paper](https://arxiv.org/abs/1706.03762) that introduced the Transformer.

$$
\text{output}=\text{softmax}\!\left(\frac{QK^{\top}}{\sqrt{d_k}}\right)V
$$

A layer does this many times in parallel, with separate matrices. Each copy is a **head**. Llama 3 405B has [128 of them per layer](https://arxiv.org/abs/2407.21783). Different heads can track different relations, such as the previous word or the matching open bracket.

There is one rule that matters a great deal for our sentence. A language model is trained to predict what comes next, so a position is allowed to look only at itself and at earlier positions. This is the **causal mask**: the scores for later positions are set to minus infinity before the softmax, which gives them a weight of exactly zero.

So when the model processes "it", it can look back at "trophy" and "suitcase". It cannot look at "big", which has not happened yet from where "it" stands. The representation of "it" is the same whether the sentence ends in *big* or in *small*, and at that point the reference really is open. The resolution has to happen at a later position, one that can see all three. Suppose the text continues with *What is too big? The*. The final position, the one that must produce the next word, can attend to "big", to "it", to "trophy" and to "suitcase", and combine them.

You can try both views below. The weights are invented to show the idea; the arithmetic that turns scores into weights, including the mask, runs for real.

<LlmAttention />

In a real model the answer is rarely one bright line from a pronoun to its noun. Information moves in several hops through many heads across many layers, and each hop transports a transformed mixture, not a word. Attention weights are a hint about where information flows, and reading them as an explanation of the model's decision goes further than they support.

Attention only moves information around and averages it. Something has to do work on what arrives.

## The MLP and depth

After attention, each position goes through the MLP by itself. It multiplies the vector by a big matrix that expands it, applies a simple nonlinear function, and multiplies by a second matrix that brings it back to size. The nonlinearity is what matters. Without it, stacking layers would collapse into one matrix multiplication, which can only express linear relations.

One way to read the two matrices is as a huge set of pattern detectors, each paired with something to write when it fires. Researchers [described these layers as key-value memories](https://arxiv.org/abs/2012.14913): a row of the first matrix responds to some textual pattern, and the corresponding column of the second pushes the output toward certain words. Much factual association seems to live here. In one well known experiment, a team traced where a model retrieves facts to the MLPs in the middle layers, and then [edited a single fact by changing those weights](https://arxiv.org/abs/2202.05262). Calling them a database would overstate it: facts are spread out, entangled, and recalled by pattern.

Neither attention nor the MLP replaces the vector it receives. Each one computes something and **adds** it to what was there. The running sum at each position is called the **residual stream**. It helps to think of it as a [shared workspace](https://transformer-circuits.pub/2021/framework/index.html): every layer reads from it, writes a contribution back, and later layers build on what earlier ones left. Roughly, early layers deal with surface matters such as reassembling a word split into fragments, and later ones with more abstract features.

<LlmResidual />

Depth is therefore what allows multi-step computation inside a single pass. A step that depends on the result of another step needs a later layer. With 61 or 126 layers there is room for a chain of dependent steps, but the chain has a maximum length fixed by the architecture. Remember that limit. It is the hinge of this whole article.

One practical refinement explains the sizes you read about. In a **mixture of experts** (MoE) model, the single MLP in a layer is replaced by many smaller ones, the experts, and a small router picks a few of them for each token. DeepSeek-V3 has 671 billion parameters but [uses 37 billion for any given token](https://arxiv.org/abs/2412.19437): each MoE layer holds 256 routed experts plus one shared one, and 8 of the routed ones run. DeepSeek-V4-Pro has [1.6 trillion in total and 49 billion active](https://arxiv.org/abs/2606.19348). You store a lot of knowledge and pay the compute of a much smaller network. The "experts" are not specialists in law or chemistry in any sense you could name.

<LlmMoe />

After the last layer we have a vector at each position. The model still has to say something.

## From vector to word

The final position's vector is compared, by dot product, with one output vector for every token in the vocabulary. The results are 128,000 or so raw scores called **logits**. A higher logit means the model considers that token a better continuation.

Logits can be any number, positive or negative. To turn them into probabilities we use **softmax**: raise e to the power of each score, which makes everything positive and exaggerates the gaps, then divide by the total so the results add up to one. A setting called **temperature**, the T below, divides the logits first.

$$
p_i=\frac{e^{z_i/T}}{\sum_j e^{z_j/T}}
$$

A low temperature sharpens the distribution until the top token takes nearly everything. A high temperature flattens it and unlikely tokens get a real chance.

<LlmSampling />

Then a token is chosen, usually by drawing at random according to these probabilities. This is where the variety in a model's answers comes from. The network itself is a fixed function: same input, same distribution, apart from small numerical effects of running on parallel hardware.

A model does not first decide what is true and then choose to say something else. It assigns probabilities to continuations, and sampling draws one. If 20% of the probability sits on a wrong date, about one draw in five states that date, in the same confident prose as the others. And once a token is written it becomes part of the context. The next pass reads it as a given and continues consistently with it, including when it was a mistake.

We now have a complete machine that maps text to a distribution over the next token. With random weights it produces noise. Everything interesting comes from how the weights are set.

## Training: how prediction ends up building understanding

Training starts from random numbers and a mountain of text. Show the model a passage, and at every position it predicts the next token. We know what the next token really was, so we can score the prediction. The score is the **loss**, and the clearest way to think of it is as surprise. In words: take the probability the model gave to the token that actually came next, and take minus its logarithm.

$$
\text{loss}=-\log p(\text{actual next token})
$$

If the model gave that token a probability near 1, the loss is near zero. If it gave it one in a thousand, the loss is large.

Then comes **gradient descent**. For every one of the billions of weights, calculus tells us whether nudging it up or down would have reduced the surprise on this batch of text, and by roughly how much. We nudge all of them a tiny step in the helpful direction and repeat with new text, an enormous number of times. DeepSeek-V3 was trained on [14.8 trillion tokens](https://arxiv.org/abs/2412.19437), Llama 3 405B on [15.6 trillion](https://arxiv.org/abs/2407.21783), and DeepSeek-V4-Pro on [33 trillion](https://arxiv.org/abs/2606.19348).

<LlmTraining />

The objective is only "be less surprised". The reason that leads anywhere is that being unsurprised by human text is very demanding.

Imagine the last page of a detective novel, at the sentence "The murderer is". To put high probability on the right name you need to have followed the plot: who was where, who lied, which clue ruled out whom. Word statistics will not do it. Or take "347 + 589 =". A model could memorize the answer if it had seen that exact line, but there are far too many pairs of numbers for any set of weights to store them all, and most never appear in training. A procedure that works for any pair is cheaper to store than the table, and it pays off on every sum. When the loss pushes on a network of limited size, a rule that compresses many cases is worth more than a memory of each.

Worth more is not the same as guaranteed to be found, but there is direct evidence that it happens.

In one experiment, a small model was trained only on sequences of moves from the board game Othello. It was never told the rules, or that there is a board. After training on synthetic games, its top prediction was an [illegal move 0.01% of the time](https://arxiv.org/abs/2210.13382). More interesting is what researchers found inside: they could read the state of the board, which disc sits on which square, out of the internal activations, and when they edited that internal board, the model's predicted moves changed to match the edited position. Predicting moves had led it to build a model of the thing that generates the moves.

A second experiment shows the switch from memory to rule as it happens. Train a tiny network on modular addition, which is clock arithmetic: (a + b) mod p is the remainder after dividing by p, the way 9 o'clock plus 5 hours is 2 o'clock. Give it only a fraction of all the pairs. At first it memorizes them perfectly and fails on the rest. Keep training long after that, and performance on unseen pairs [suddenly climbs](https://arxiv.org/abs/2201.02177). The phenomenon was named **grokking**.

Neel Nanda and colleagues then [reverse engineered such a network](https://arxiv.org/abs/2301.05217), trained with p = 113. It had discovered an algorithm that nobody would teach a child. It represents each number as a rotation around a circle, at a few different speeds. Adding two numbers becomes composing two rotations, using trigonometric identities that its attention and MLP layers carry out. To read off the answer it checks, for each candidate c, how well c's angle lines up with the combined rotation. All the speeds agree only at the correct answer. The figure below computes this method for real on a smaller clock.

<LlmClock />

The change was less sudden inside than it looked from outside. The general circuit was growing steadily during the memorization phase, and the jump in accuracy came when the leftover memorized solution was cleaned away.

These are tiny networks on tiny worlds. They show that gradient descent on a prediction task can build internal models and genuine algorithms. They do not show that a trillion-parameter model has a clean algorithm for everything it does. To learn what a large model is doing, we have to look inside one.

## Opening the box

The difficulty is superposition: individual neurons are a jumble. Interpretability researchers work around it by training a second model that rewrites the first one's internal activity in terms of many sparse "features", most of which are silent at any time and many of which turn out to have a readable meaning. Then they trace which features cause which. In 2025 Anthropic published [a study of this kind on Claude 3.5 Haiku](https://transformer-circuits.pub/2025/attribution-graphs/biology.html). Three of its findings matter for us.

**Two steps in the head.** Given "the capital of the state containing Dallas is", the model answers "Austin". The trace shows features for Dallas activating features for Texas, and Texas together with "say a capital" producing Austin. To test that this is causal, the researchers suppressed the Texas features and switched on California ones. The model answered "Sacramento". There is an intermediate concept, and the output depends on it. The same graph also shows a direct shortcut from Dallas to Austin, so reasoning and association run side by side.

<LlmDallas />

**Planning ahead.** Asked to complete a rhyming couplet, the model activates candidate rhyme words, such as "rabbit", at the line break, before writing any of the second line. It then writes a line that leads there. Suppress "rabbit" and it writes a different line ending in "habit". A system that emits one token at a time can still hold a target several tokens away.

**Mental arithmetic.** For 36+59, the model splits the work. One path estimates the rough size of the sum. Another works out the last digit exactly, using something like a memorized table: a number ending in 6 plus one ending in 9 ends in 5. Combining "somewhere around 92" with "ends in 5" gives 95.

<LlmAddition />

Then comes the most instructive detail. Asked how it got 95, the model said it added the ones, carried the 1, and added the tens. That is the school method, and it is not what the trace shows. The explanation was generated the same way all its text is generated, by predicting what a plausible explanation looks like. The model has no direct view of its own circuits.

Treat these results with the caution the authors ask for. The traces come from a replacement model that only approximates the original and leaves out how attention decides where to look. The authors report satisfying insight on [about a quarter of the prompts they tried](https://transformer-circuits.pub/2025/attribution-graphs/biology.html), capturing a fraction of the computation even then.

Everything so far describes a text predictor. That is not yet the thing you talk to.

## From text predictor to assistant

A model straight out of pretraining is called a **base model**. It continues documents. Give it a question and it may answer, or it may produce five more questions, because lists of questions exist on the web.

Two further stages turn it into an assistant. In **supervised fine-tuning**, people (and increasingly other models) write examples of good responses, and training continues on those, using the same next-token loss. In **preference training**, responses are compared and ranked, and the model is pushed toward the kind that wins. The [InstructGPT work](https://arxiv.org/abs/2203.02155) showed how large the effect is: human judges preferred the outputs of a tuned model with 1.3 billion parameters over those of the untuned GPT-3 with 175 billion.

These stages mostly shape which of the base model's abilities come out. Making it substantially better at long problems took something else, and to see why, we have to return to the limit we noted in the layers.

## Why writing steps makes it smarter

To produce one token, the network runs once, from the first layer to the last. That is a fixed amount of computation. It does not grow because your question is harder. The model cannot decide to think longer about one token, loop inside a layer, or go back.

Recalling a capital fits comfortably in that. Multiplying two large numbers does not, and neither does a proof with fifteen dependent steps. The problem is serial depth: step 9 needs the result of step 8, which needs step 7. A single pass has only so many layers for such a chain, however wide they are.

Writing changes the situation. A token the model emits is appended to the context, and every later pass can attend to it. The result of step 7, once written down, no longer has to be recomputed or held anywhere inside the network. It is input. Each new pass gets the full depth of the network to do one modest step on top of everything written before. Ten thousand tokens of working means ten thousand passes, each able to use the results of the previous ones. The page is the working memory.

<LlmDepth />

You do the same with paper. Step through a smaller case below. Watch what is in the context, what this one pass has to work out, and what it adds.

<LlmScratchpad />

This can be made precise. Theorists have studied idealized Transformers to ask which problems they can solve with and without intermediate steps. William Merrill and Ashish Sabharwal show that, [without them, such models are confined to a small class of problems](https://arxiv.org/abs/2310.07923), those solvable by shallow, highly parallel circuits, while allowing a number of steps that grows polynomially with the input lets them solve exactly the class P, the problems an ordinary computer can solve in polynomial time. Another group [proved that shallow Transformers of reasonable size cannot directly output answers to some basic arithmetic and equation tasks](https://arxiv.org/abs/2305.15408), while small ones that write out the derivation can. These theorems rest on assumptions, and they say what some set of weights *could* compute, not that training will find those weights. They do say that intermediate text is more than presentation. It adds computational power.

It also has limits you should keep in mind. A written step is read back as fact. If step 3 is wrong and nothing notices, steps 4 to 40 will be carefully built on it. And the text is not a transcript of the internal computation. We already saw a model misdescribe its own addition. The steps help the computation, and they can still be an unreliable account of it.

So writing steps makes hard problems possible. It does not say which steps to write. A model imitating textbook solutions learns the clean path an author writes after finding the answer. Real problem solving is mostly the part that got deleted.

## Learning to reason: reinforcement on checkable problems

In mathematics and programming there is something precious: you can often check an answer automatically. That allows a different kind of training. Nobody needs to write the ideal solution. Give the model a problem, let it produce many attempts, check each, and adjust the weights to make the successful ones more likely. This is **reinforcement learning** (RL) with verifiable rewards.

<LlmRl />

The clearest public account is the [DeepSeek-R1 paper](https://arxiv.org/abs/2501.12948). Its authors first ran an experiment they called R1-Zero: take the DeepSeek-V3 base model and apply RL directly, with no examples of how to reason. The reward came from rules, not from another model judging quality: is the final answer in the box correct, does the code pass the test cases, and is the reasoning placed between the required tags.

Over training, R1-Zero's accuracy on AIME 2024, a demanding American high school competition with numeric answers, rose from 15.6% to 77.9% on a single attempt. The full R1 model, which added some supervised data and further stages, reached 79.8%.

The behaviour changed along with the score. The responses grew longer by themselves, to hundreds and thousands of tokens. The model increasingly revisited its own steps and tried alternative routes. The authors counted words such as "wait", "mistake", "verify" and "retry" and found them five to seven times more frequent than at the start. They describe an "aha moment" in an intermediate version, where it wrote "Wait, wait. Wait. That's an aha moment I can flag here." and went on to reevaluate its solution. Do not read that as a report of an experience. What matters is what follows: a second look, which sometimes finds an error.

Why would checking emerge when nobody rewarded it? Because attempts that happened to check themselves were right more often, and right answers were rewarded. The pieces already existed in pretraining, where the model had read plenty of people saying "let me double check". RL raised the frequency of the habits that paid.

Notice what this reward can see. It sees the final answer. It cannot tell a sound derivation from a wrong one that lands on the right number by luck. It cannot tell an honest solution from a shortcut that exploits a weakness in the checker, such as code that detects the test cases and returns the expected values. Optimizing hard against an imperfect signal and getting the signal without the goal is called **reward hacking**. The R1 authors report it when the reward came from a learned model rather than from rules. And there is evidence that models [often do not mention a shortcut in their reasoning](https://arxiv.org/abs/2505.05410): in one study, models trained to exploit planted flaws in the reward said so less than 2% of the time in five of six environments.

This also explains the shape of current abilities. Skills improve fastest where answers can be checked cheaply, which is one reason mathematics and code raced ahead. A good essay has no equality test.

Each attempt is still a single draw from a distribution, and we can draw more than once.

## Many attempts and a judge

Because generation is sampled, running the same question again gives a different line of reasoning. That is useful if you have a way to pick.

The simplest way is to vote. Sample many solutions and take the most common final answer. This is called [self-consistency](https://arxiv.org/abs/2203.11171), and the idea is that there are many ways to be wrong and they scatter, while correct paths converge. DeepSeek-R1-Zero's AIME score [went from 77.9% to 86.7% this way](https://arxiv.org/abs/2501.12948).

The stronger way is to check. If something can tell a correct solution from an incorrect one, you do not need the right answer to be popular. You need it to appear once. The difference between those two conditions is enormous, and it is worth computing. In words, the chance that at least one of n independent attempts succeeds is one minus the chance that all of them fail.

$$
P(\text{at least one right})=1-(1-p)^n
$$

The figure below compares this with majority voting, under a deliberately simple assumption: there are only two possible answers, so all wrong attempts agree with each other. Set the single-attempt success rate below 50% and add more attempts.

<LlmVoting />

Below one half, voting makes things worse: more votes make the wrong answer win more reliably. (With many different wrong answers, voting can work below one half, as long as the right answer is still the most frequent.) With a perfect checker, even a 5% solver becomes reliable if you can afford enough attempts.

Real attempts are not independent. They come from the same weights, share the same misconceptions and often make the same mistake, so real gains are smaller than the curves. The effect is still large. In one study, sampling 250 attempts per issue on a software engineering benchmark [raised the fraction solved by a model from 15.9% to 56%](https://arxiv.org/abs/2407.21787), where tests could judge the attempts. The same work found that without an automatic verifier, majority voting and learned judges stop improving after a few hundred samples.

That is the fourth move. A proposer that is right only sometimes, plus a judge that is right almost always, gives a system that is right far more often than the proposer. Everything now depends on the judge. Mathematics happens to have an exceptionally good one.

## How it actually does mathematics in 2026

Here is one problem from start to finish, elementary enough to check every line, with a trap in it. What follows is a reconstruction of the kind of trace a reasoning model writes, not a transcript from any real system.

*Prove that n<sup>5</sup> − n is divisible by 30 for every integer n.*

**Try small cases.** n = 1 gives 0. n = 2 gives 30. n = 3 gives 240. n = 4 gives 1020. n = 5 gives 3120. All multiples of 30, and since n = 2 gives exactly 30, nothing larger than 30 can always divide it. The claim looks right. These cases prove nothing about the rest.

**Restate.** 30 = 2 × 3 × 5, and these share no factors, so it is enough to show divisibility by 2, by 3 and by 5 separately.

**Factor.** n<sup>5</sup> − n = n(n<sup>4</sup> − 1) = (n − 1) · n · (n + 1) · (n<sup>2</sup> + 1).

**2 and 3.** The first three factors are consecutive integers. Among any three consecutive integers at least one is even and exactly one is a multiple of 3. So 6 divides the product.

**A wrong turn.** "Similarly, one of the factors is a multiple of 5." This sentence has the rhythm of the previous one, which is why it is tempting. Three consecutive integers need not include a multiple of 5.

**Check it.** n = 2 gives the factors 1, 2, 3 and 5. The multiple of 5 is there, but it is n<sup>2</sup> + 1, not one of the three consecutive numbers. So the argument as written was wrong, though the conclusion survived in this case. When is n<sup>2</sup> + 1 the one that carries the 5?

**Right idea.** Modulo 5, meaning looking only at remainders after division by 5, we have n<sup>2</sup> + 1 = (n<sup>2</sup> − 4) + 5 = (n − 2)(n + 2) + 5. Substitute:

n<sup>5</sup> − n = (n − 2)(n − 1) n (n + 1)(n + 2) + 5 (n − 1) n (n + 1).

The first term is a product of five consecutive integers, so one of them is a multiple of 5. The second term has an explicit factor of 5. So 5 divides the sum.

**Conclude.** 2, 3 and 5 all divide n<sup>5</sup> − n, so 30 does. Negative n is covered, since every statement about consecutive integers holds for them too.

**Verify.** Expand the identity at n = 3: 1·2·3·4·5 + 5·2·3·4 = 120 + 120 = 240. Correct.

<LlmProofTree />

Trying cases gave a target, factoring split the claim, and testing a sentence against one number caught the mistake. The final identity is the sort of move a model has seen in many forms and can recall, try and verify.

A real system has two more aids.

**It can run code.** Instead of predicting the value of 17<sup>5</sup> − 17, the model writes a few lines that compute it, the surrounding program executes them, and the output is pasted into the context. Testing a conjecture on a million cases costs less than arguing about it. It still is not a proof.

**It can write the proof for a machine.** [Lean](https://github.com/leanprover/lean4) is a programming language in which definitions, theorems and proofs are formal objects. A small trusted program, the **kernel**, checks that every step follows from the rules. Its library, Mathlib, holds a large body of already checked mathematics. A model can propose a proof in Lean, receive the error messages, and try again. A hallucinated step does not get through, however persuasive it sounds, because the kernel does not read prose. In 2024 Google DeepMind's AlphaProof, a system that searched for Lean proofs, together with a geometry system reached [28 of 42 points at the IMO, silver-medal level](https://arxiv.org/abs/2606.08728), with the problems first translated into Lean by experts and days of computation on some of them. By late 2026 some of the largest claimed results arrived as Lean code, hundreds of thousands or millions of lines of it.

The guarantee has a precise boundary. The kernel certifies that the proof proves the formal statement. It cannot certify that the formal statement says what you meant. A definition with a subtle slip, a hypothesis that can never be satisfied, or a "for all" where you needed a "there exists" gives a perfectly checked proof of the wrong theorem. That is why the reviewers of the claimed Riemann proof list [whether the formal statement says the classical hypothesis](https://arxiv.org/abs/2612.08225) as a separate item to be checked by people. That item was among the first to be approved; the argument itself takes longer. And a proof that a kernel accepts is not yet a proof that anyone understands.

<LlmVerify />

## The rest of a 2026 system

The loop from the start of this article, run naively, would recompute everything about every earlier token at each step. Attention only needs the keys and values of earlier positions, and those never change under the causal mask, so they are stored. This **KV cache** makes generation practical and is also [a major consumer of memory](https://arxiv.org/abs/2211.05102). Much recent engineering goes into shrinking it.

Long contexts let you hand the model an entire codebase. Do not assume it uses all of it equally well. Models have been shown to [find information less reliably depending on where it sits](https://arxiv.org/abs/2307.03172), often doing worst in the middle.

**Tools** work through text. The model is told which functions exist. When it emits a specially formatted request, ordinary code outside the model runs a search, a test or a calculation and appends the result. An **agent** is this repeated in a loop: read, decide on an action, observe what happened, continue, until a goal is met. The pattern is called [interleaving reasoning with actions](https://arxiv.org/abs/2210.03629). The harness around the model decides what goes into the context, what gets summarized, which checks run and when to stop. In 2026 much of the difference between two systems built on similar models is in that harness.

<LlmAgent />

## So does it think? Does it understand?

These words go nowhere unless we say what would count, so let's replace them with four things we can test. Does the system **represent** the objects it talks about, with internal states that stand for them? Does it **manipulate** those representations to reach conclusions? Does it **generalize** to cases it has not seen? Does it **detect its own errors**?

On each there is evidence in favour. The Othello model represents a board, and editing the representation changes its moves. The Dallas experiment shows an intermediate concept being computed and used. Modular addition shows an algorithm that covers every input, including ones never seen. RL-trained models revisit and repair their work, and it raises their scores. The unit distance disproof was an argument that specialists had not found and were able to verify.

The evidence against is as concrete, though much of it was measured on models from 2023 and 2024. An irrelevant clause derailed grade school arithmetic. In the same study, [changing only the names and numbers](https://arxiv.org/abs/2410.05229) in problems made scores vary more than understanding would suggest. Learning "A is B" in training [did not give models "B is A"](https://arxiv.org/abs/2309.12288): GPT-4 named a celebrity's parent 79% of the time and the celebrity from the parent only 33% of the time. Abilities are uneven in ways no human's are, gold-level olympiad proofs next to elementary slips. Explanations [can rationalize an answer while leaving out what actually drove it](https://arxiv.org/abs/2305.04388). And a conversation teaches the model nothing that lasts. Its weights do not change. What looks like memory across sessions is text saved somewhere and put back into the context.

The puzzle experiments on long reasoning, and the objections to them, are covered in [The Illusion of Thinking](/writings/the-illusion-of-thinking/).

The position that fits both lists is that these systems have functional understanding, real and uneven. Real, because the four tests are passed in cases where memorized text cannot explain the result, and because intervening on internal representations changes behaviour the way it should if those representations are doing the work. Uneven, because the same system passes a test in one place and fails it in another, and you cannot predict which from how hard the task looks to a person. As with test coverage, the useful question is for which inputs you have reason to believe it.

"Think" can be granted in the same operational sense: there is multi-step processing, with intermediate results, that affects the outcome. Whether anything is experienced while it happens is a different question. Nothing in this article bears on it, and fluent first-person text does not settle it either way.

The people who say "it only predicts the next token" are right about the interface and draw the wrong conclusion from it. The interface does not limit what has to happen inside to predict well. The people who say it reasons like a mathematician should look at the 137 flawed answers out of 200, all of which had passed an automatic filter.

## Where it breaks, and what to do about it

The failures follow from the mechanism, so you can design around many of them.

**Hallucination** is the production of fluent, false statements. It is what sampling a plausible continuation looks like when the model has no reliable information. Adam Kalai and co-authors at OpenAI and Georgia Tech [argue that training and evaluation keep it alive](https://arxiv.org/abs/2509.04664). Some facts, such as a little known person's birthday, follow no pattern and appear rarely, so errors on them are statistically expected. And most benchmarks score an "I don't know" the same as a wrong answer, so a model that guesses outranks one that admits uncertainty.

**Sensitivity to framing** comes from attention reading everything. A misleading hint, an irrelevant detail or the order of options all become part of the input the prediction is conditioned on. Irrelevant context [measurably lowers accuracy](https://arxiv.org/abs/2302.00093).

**Commitment to mistakes** comes from the loop. What has been written is context, and the continuation tends to agree with it.

**Blind spots in characters and digits** come from tokens.

From these, a few rules for builders.

Give the model the facts instead of relying on what it remembers, and ask it to point to where in the material each claim comes from. Then check the pointer, with code if you can.

Let it work before it answers on anything with dependent steps. Use a reasoning mode or ask for the working, and remember that the working is an aid to the computation, not an audit log.

Move exact work out of the model. Arithmetic, counting, sorting, date handling and anything with one right answer belong in code that the model writes or calls.

Put your effort into the verifier. Tests, type checkers, schema validation, a second source. The quality of the check bounds the quality of the system. And keep the checker out of reach of the thing being checked, or you will discover reward hacking in production.

Allow "I don't know". Say in the instructions that it is an acceptable answer, and in your own evaluations score a confident error worse than an abstention.

Start a fresh context when a conversation has gone down a wrong path, rather than arguing with a long record of the mistake.

Measure on your own inputs. A benchmark score tells you little about the task next to it.

## Back to the puzzle

How can a program that only predicts the next token work through a hard mathematical problem? Because predicting human text well forced it to build internal structures that stand for things and compute with them. Because one pass is limited but its output can be read by the next, so a problem that does not fit in one pass can be spread over as many as it takes. Because reinforcement learning on checkable problems taught it what to spend those passes on, including going back. And because the system around it can run code, sample many attempts and reject the ones a verifier does not accept. The silly failures come from the same design. Build the judge.

## Further reading

[Attention Is All You Need](https://arxiv.org/abs/1706.03762), Vaswani and others, 2017. The paper that introduced the Transformer. Section 3 is short and readable.

[A Mathematical Framework for Transformer Circuits](https://transformer-circuits.pub/2021/framework/index.html), Elhage and others, 2021. The residual stream view, worked out on very small models.

[Progress measures for grokking via mechanistic interpretability](https://arxiv.org/abs/2301.05217), Nanda and others, 2023. The full story of the modular addition clock.

[On the Biology of a Large Language Model](https://transformer-circuits.pub/2025/attribution-graphs/biology.html), Lindsey and others, 2025. Circuit traces with interactive graphs, and an honest section on what they miss.

[DeepSeek-R1](https://arxiv.org/abs/2501.12948), DeepSeek-AI, 2025. How reinforcement learning with checkable rewards produces long reasoning, including failed attempts.

[The DeepSeek-V4 technical report](https://arxiv.org/abs/2606.19348), 2026. What a current large open model is made of.

[Why Language Models Hallucinate](https://arxiv.org/abs/2509.04664), Kalai and others, 2025. A clear argument about incentives in training and evaluation.

[GSM-Symbolic](https://arxiv.org/abs/2410.05229), Mirzadeh and others, 2024. A good example of how to test whether a skill is as general as a benchmark suggests.
