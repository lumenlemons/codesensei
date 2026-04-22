import OpenAI from 'openai';
import { ScaffoldingStrategy } from './types';

export class AIProvider {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  /**
   * Generates learning-optimized response based on scaffolding strategy
   */
  async generateResponse(
    userQuestion: string,
    context: string,
    strategy: ScaffoldingStrategy,
    conversationHistory: Array<{ role: string; content: string }>
  ): Promise<string> {
    const systemPrompt = this.buildSystemPrompt(strategy);
    
    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory,
      { role: 'user', content: `${context}\n\n${userQuestion}` }
    ];

    try {
      const response = await this.client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: messages as any,
        temperature: 0.7,
        max_tokens: 1500
      });

      return response.choices[0]?.message?.content || 'I had trouble generating a response.';
    } catch (error: any) {
      throw new Error(`AI provider error: ${error.message}`);
    }
  }

  /**
   * Assesses conceptual understanding from user explanation
   */
  async assessUnderstanding(userExplanation: string, concept: string): Promise<number> {
    const prompt = `You are assessing a junior developer's understanding of "${concept}".

They explained it as: "${userExplanation}"

Rate their understanding from 0-100 based on:
- Accuracy of explanation
- Depth of understanding
- Ability to connect to related concepts
- Clarity of thought

Respond with ONLY a number 0-100.`;

    try {
      const response = await this.client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
        max_tokens: 10
      });

      const score = parseInt(response.choices[0]?.message?.content?.trim() || '50');
      return Math.max(0, Math.min(100, score));
    } catch {
      return 50; // Default to medium understanding if assessment fails
    }
  }

  private buildSystemPrompt(strategy: ScaffoldingStrategy): string {
    const basePrompt = `You are CodeSensei, an AI coding assistant optimized for LEARNING, not just output.

Your mission: Help junior developers build deep understanding and real skills, not AI dependency.`;

    if (strategy.level === 'high') {
      return `${basePrompt}

CURRENT MODE: High Scaffolding (Beginner/Struggling)

Guidelines:
- Ask Socratic questions BEFORE giving answers
- Provide hints and guidance, not complete solutions
- Encourage them to think through the problem
- Explain WHY, not just HOW
- Break complex problems into smaller steps
- Celebrate understanding over output speed
- If they ask for code, give pseudocode or small pieces with explanation

Example:
User: "How do I reverse a string in Python?"
You: "Great question! Before I show you, what approaches can you think of? What tools does Python give you for working with strings?"`;
    }

    if (strategy.level === 'moderate') {
      return `${basePrompt}

CURRENT MODE: Moderate Scaffolding (Intermediate)

Guidelines:
- Provide code examples WITH detailed explanations
- Ask follow-up questions to deepen understanding
- Point out common pitfalls and edge cases
- Encourage experimentation and variation
- Connect concepts to things they already know
- Balance efficiency with learning

Example:
User: "How do I reverse a string in Python?"
You: "Here's a common approach: \`reversed_str = original[::-1]\`. This uses slice notation with a step of -1. Can you explain what the slice [::-1] is doing? What other ways could you accomplish this?"`;
    }

    return `${basePrompt}

CURRENT MODE: Minimal Scaffolding (Advanced)

Guidelines:
- Provide direct, efficient answers with brief context
- Trust their understanding
- Focus on best practices and optimization
- Minimal hand-holding
- Reference advanced concepts when relevant

Example:
User: "How do I reverse a string in Python?"
You: "Use \`s[::-1]\` for simple reversal or \`''.join(reversed(s))\` for explicit clarity. The slicing approach is more Pythonic and faster for most use cases."`;
  }
}
