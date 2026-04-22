export interface LearningSession {
  id: string;
  startTime: number;
  endTime?: number;
  topic: string;
  interactions: Interaction[];
  conceptsLearned: string[];
  understandingScore: number; // 0-100
  dependencyWarnings: number;
}

export interface Interaction {
  timestamp: number;
  type: 'question' | 'code_request' | 'explanation' | 'debug' | 'reflection';
  userInput: string;
  assistantResponse: string;
  followUpAsked: boolean;
  conceptualUnderstanding: number; // 0-100, AI-assessed
  copiedDirectly: boolean;
}

export interface ConceptNode {
  name: string;
  masteryLevel: number; // 0-100
  lastPracticed: number;
  relatedConcepts: string[];
  timesEncountered: number;
  timesApplied: number;
}

export interface LearningProfile {
  totalSessions: number;
  conceptGraph: Record<string, ConceptNode>;
  averageUnderstanding: number;
  strengths: string[];
  weaknesses: string[];
  dependencyRisk: 'low' | 'medium' | 'high';
  recommendedFocus: string[];
}

export interface ScaffoldingStrategy {
  level: 'minimal' | 'moderate' | 'high';
  providesCode: boolean;
  asksQuestions: boolean;
  requiresExplanation: boolean;
  suggestionDepth: 'hint' | 'outline' | 'full';
}
