import { ConceptNode, Interaction, LearningProfile, ScaffoldingStrategy } from './types';

export class LearningEngine {
  private profile: LearningProfile;

  constructor(profile: LearningProfile) {
    this.profile = profile;
  }

  /**
   * Determines scaffolding strategy based on concept mastery and user patterns
   */
  getScaffoldingStrategy(topic: string, recentInteractions: Interaction[]): ScaffoldingStrategy {
    const concept = this.profile.conceptGraph[topic];
    const masteryLevel = concept?.masteryLevel || 0;
    
    // Check for copy-paste dependency pattern
    const recentCopying = recentInteractions
      .slice(-5)
      .filter(i => i.copiedDirectly).length;
    
    const avgUnderstanding = recentInteractions
      .slice(-5)
      .reduce((sum, i) => sum + i.conceptualUnderstanding, 0) / 5;

    // Low mastery + high copying = need more scaffolding
    if (masteryLevel < 30 || (recentCopying > 2 && avgUnderstanding < 40)) {
      return {
        level: 'high',
        providesCode: false,
        asksQuestions: true,
        requiresExplanation: true,
        suggestionDepth: 'hint'
      };
    }

    // Medium mastery = moderate scaffolding
    if (masteryLevel < 70) {
      return {
        level: 'moderate',
        providesCode: true,
        asksQuestions: true,
        requiresExplanation: false,
        suggestionDepth: 'outline'
      };
    }

    // High mastery = minimal scaffolding
    return {
      level: 'minimal',
      providesCode: true,
      asksQuestions: false,
      requiresExplanation: false,
      suggestionDepth: 'full'
    };
  }

  /**
   * Generates Socratic prompting based on scaffolding level
   */
  generateSocraticPrompt(userQuestion: string, strategy: ScaffoldingStrategy): string {
    if (strategy.level === 'minimal') {
      return userQuestion; // Pass through for high-mastery users
    }

    const prompts = {
      high: [
        "Before I help with that, what have you tried so far?",
        "What do you think the core issue might be here?",
        "Can you break this problem down into smaller steps?",
        "What's your understanding of how this works?"
      ],
      moderate: [
        "I can help! First, what approach are you considering?",
        "Let's think through this together. What's the first step?",
        "Have you encountered something similar before?"
      ]
    };

    const pool = prompts[strategy.level] || prompts.high;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /**
   * Updates concept mastery based on interaction quality
   */
  updateConceptMastery(concept: string, interaction: Interaction): void {
    if (!this.profile.conceptGraph[concept]) {
      this.profile.conceptGraph[concept] = {
        name: concept,
        masteryLevel: 0,
        lastPracticed: Date.now(),
        relatedConcepts: [],
        timesEncountered: 0,
        timesApplied: 0
      };
    }

    const node = this.profile.conceptGraph[concept];
    node.timesEncountered++;
    node.lastPracticed = Date.now();

    // Reward deep understanding, penalize copy-paste
    if (interaction.followUpAsked && interaction.conceptualUnderstanding > 60) {
      node.timesApplied++;
      node.masteryLevel = Math.min(100, node.masteryLevel + 5);
    } else if (interaction.copiedDirectly && interaction.conceptualUnderstanding < 40) {
      node.masteryLevel = Math.max(0, node.masteryLevel - 2);
    }
  }

  /**
   * Assesses dependency risk based on usage patterns
   */
  assessDependencyRisk(sessions: Interaction[]): 'low' | 'medium' | 'high' {
    if (sessions.length < 5) return 'low';

    const recentSessions = sessions.slice(-20);
    const copyRate = recentSessions.filter(s => s.copiedDirectly).length / recentSessions.length;
    const avgUnderstanding = recentSessions.reduce((s, i) => s + i.conceptualUnderstanding, 0) / recentSessions.length;
    const followUpRate = recentSessions.filter(s => s.followUpAsked).length / recentSessions.length;

    // High copy rate + low understanding + no follow-ups = HIGH RISK
    if (copyRate > 0.6 && avgUnderstanding < 40 && followUpRate < 0.2) {
      return 'high';
    }

    if (copyRate > 0.4 || avgUnderstanding < 50) {
      return 'medium';
    }

    return 'low';
  }

  /**
   * Generates personalized learning recommendations
   */
  getRecommendations(): string[] {
    const recommendations: string[] = [];
    const concepts = Object.values(this.profile.conceptGraph);

    // Find weak concepts that are frequently encountered
    const weakFrequent = concepts
      .filter(c => c.masteryLevel < 50 && c.timesEncountered > 3)
      .sort((a, b) => b.timesEncountered - a.timesEncountered)
      .slice(0, 3);

    if (weakFrequent.length > 0) {
      recommendations.push(
        `🎯 Focus areas: ${weakFrequent.map(c => c.name).join(', ')} - You've seen these often but mastery is still building.`
      );
    }

    // Detect stagnation
    const staleSkills = concepts.filter(
      c => Date.now() - c.lastPracticed > 7 * 24 * 60 * 60 * 1000 && c.masteryLevel > 30
    );

    if (staleSkills.length > 0) {
      recommendations.push(
        `⏰ Skills getting rusty: ${staleSkills.slice(0, 3).map(c => c.name).join(', ')} - Review these soon!`
      );
    }

    if (this.profile.dependencyRisk === 'high') {
      recommendations.push(
        `⚠️  Dependency alert: You're accepting a lot of AI code without deep understanding. Try explaining solutions in your own words before using them.`
      );
    }

    return recommendations;
  }

  getProfile(): LearningProfile {
    return this.profile;
  }
}
