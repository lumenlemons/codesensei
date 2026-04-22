#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import Conf from 'conf';
import { marked } from 'marked';
import { markedTerminal } from 'marked-terminal';
import { LearningEngine } from './learning-engine';
import { AIProvider } from './ai-provider';
import { LearningProfile, Interaction, LearningSession } from './types';

marked.use(markedTerminal() as any);

const config = new Conf({ projectName: 'codesensei' });

const program = new Command();

program
  .name('sensei')
  .description('Learning-optimized AI coding assistant that builds skills, not dependency')
  .version('0.1.0');

program
  .command('init')
  .description('Initialize CodeSensei with your OpenAI API key')
  .action(async () => {
    const { apiKey } = await inquirer.prompt([
      {
        type: 'password',
        name: 'apiKey',
        message: 'Enter your OpenAI API key:',
        validate: (input) => input.length > 0 || 'API key required'
      }
    ]);

    config.set('apiKey', apiKey);
    
    // Initialize empty learning profile
    const profile: LearningProfile = {
      totalSessions: 0,
      conceptGraph: {},
      averageUnderstanding: 0,
      strengths: [],
      weaknesses: [],
      dependencyRisk: 'low',
      recommendedFocus: []
    };
    
    config.set('profile', profile);
    config.set('sessions', []);

    console.log(chalk.green('\n✓ CodeSensei initialized!'));
    console.log(chalk.cyan('\nRun `sensei learn` to start your first learning session.'));
  });

program
  .command('learn')
  .description('Start an interactive learning session')
  .option('-t, --topic <topic>', 'Topic you want to learn')
  .action(async (options) => {
    const apiKey = config.get('apiKey') as string;
    if (!apiKey) {
      console.log(chalk.red('❌ Not initialized. Run `sensei init` first.'));
      return;
    }

    let profile = config.get('profile') as LearningProfile;
    const sessions = (config.get('sessions') as LearningSession[]) || [];
    
    const engine = new LearningEngine(profile);
    const ai = new AIProvider(apiKey);

    const topic = options.topic || (await inquirer.prompt([{
      type: 'input',
      name: 'topic',
      message: 'What do you want to learn about today?'
    }])).topic;

    console.log(chalk.cyan(`\n🎓 Starting learning session: ${topic}\n`));
    
    const session: LearningSession = {
      id: Date.now().toString(),
      startTime: Date.now(),
      topic,
      interactions: [],
      conceptsLearned: [],
      understandingScore: 0,
      dependencyWarnings: 0
    };

    const conversationHistory: Array<{ role: string; content: string }> = [];
    
    while (true) {
      const { question } = await inquirer.prompt([{
        type: 'input',
        name: 'question',
        message: chalk.yellow('You:'),
        validate: (input) => input.trim().length > 0 || 'Please enter a question'
      }]);

      if (question.toLowerCase() === 'exit' || question.toLowerCase() === 'quit') {
        break;
      }

      // Determine scaffolding strategy
      const strategy = engine.getScaffoldingStrategy(topic, session.interactions);
      
      // Generate response
      const response = await ai.generateResponse(
        question,
        `Learning topic: ${topic}`,
        strategy,
        conversationHistory
      );

      conversationHistory.push(
        { role: 'user', content: question },
        { role: 'assistant', content: response }
      );

      console.log(chalk.green('\nSensei:'));
      console.log(marked(response));

      // Check for understanding if high scaffolding
      let understandingScore = 70; // Default moderate
      let followUpAsked = false;

      if (strategy.level === 'high' && strategy.requiresExplanation) {
        const { wantToExplain } = await inquirer.prompt([{
          type: 'confirm',
          name: 'wantToExplain',
          message: chalk.cyan('Can you explain this concept in your own words?'),
          default: false
        }]);

        if (wantToExplain) {
          const { explanation } = await inquirer.prompt([{
            type: 'input',
            name: 'explanation',
            message: chalk.yellow('Your explanation:')
          }]);

          understandingScore = await ai.assessUnderstanding(explanation, topic);
          followUpAsked = true;

          if (understandingScore >= 70) {
            console.log(chalk.green('\n✨ Great understanding! You\'re building real skills.\n'));
          } else if (understandingScore >= 40) {
            console.log(chalk.yellow('\n🤔 You\'re on the right track. Let\'s dig deeper.\n'));
          } else {
            console.log(chalk.red('\n🎯 Let\'s revisit this concept. Understanding > speed.\n'));
          }
        }
      }

      const { copied } = await inquirer.prompt([{
        type: 'confirm',
        name: 'copied',
        message: chalk.dim('Did you copy code without fully understanding it?'),
        default: false
      }]);

      const interaction: Interaction = {
        timestamp: Date.now(),
        type: 'question',
        userInput: question,
        assistantResponse: response,
        followUpAsked,
        conceptualUnderstanding: understandingScore,
        copiedDirectly: copied
      };

      session.interactions.push(interaction);
      engine.updateConceptMastery(topic, interaction);

      // Dependency warning
      if (copied && understandingScore < 50) {
        session.dependencyWarnings++;
        if (session.dependencyWarnings >= 3) {
          console.log(chalk.red('\n⚠️  DEPENDENCY ALERT: You\'re building AI reliance, not skills.\n'));
          console.log(chalk.yellow('Try this: Explain each piece of code BEFORE using it.\n'));
        }
      }
    }

    // End session
    session.endTime = Date.now();
    session.understandingScore = session.interactions.reduce((s, i) => 
      s + i.conceptualUnderstanding, 0) / session.interactions.length;

    sessions.push(session);
    
    // Update profile
    profile = engine.getProfile();
    profile.totalSessions++;
    profile.dependencyRisk = engine.assessDependencyRisk(
      sessions.flatMap(s => s.interactions)
    );

    config.set('profile', profile);
    config.set('sessions', sessions);

    console.log(chalk.cyan('\n📊 Session Summary:'));
    console.log(`Time spent: ${Math.round((session.endTime - session.startTime) / 60000)} minutes`);
    console.log(`Understanding score: ${Math.round(session.understandingScore)}/100`);
    console.log(`Dependency risk: ${profile.dependencyRisk.toUpperCase()}\n`);

    const recommendations = engine.getRecommendations();
    if (recommendations.length > 0) {
      console.log(chalk.magenta('💡 Recommendations:\n'));
      recommendations.forEach(r => console.log(`  ${r}`));
    }

    console.log(chalk.green('\n✨ Keep building! Run `sensei stats` to see your progress.\n'));
  });

program
  .command('stats')
  .description('View your learning progress and skill map')
  .action(() => {
    const profile = config.get('profile') as LearningProfile;
    const sessions = (config.get('sessions') as LearningSession[]) || [];

    if (!profile || sessions.length === 0) {
      console.log(chalk.yellow('No learning data yet. Run `sensei learn` to start!'));
      return;
    }

    console.log(chalk.cyan.bold('\n📈 Your Learning Journey\n'));
    console.log(`Total sessions: ${profile.totalSessions}`);
    console.log(`Dependency risk: ${chalk[profile.dependencyRisk === 'low' ? 'green' : profile.dependencyRisk === 'medium' ? 'yellow' : 'red'](profile.dependencyRisk.toUpperCase())}`);
    
    const concepts = Object.values(profile.conceptGraph)
      .sort((a, b) => b.masteryLevel - a.masteryLevel);

    if (concepts.length > 0) {
      console.log(chalk.cyan('\n🎯 Skill Mastery:\n'));
      concepts.slice(0, 10).forEach(c => {
        const bar = '█'.repeat(Math.round(c.masteryLevel / 10));
        const empty = '░'.repeat(10 - Math.round(c.masteryLevel / 10));
        const color = c.masteryLevel >= 70 ? chalk.green : c.masteryLevel >= 40 ? chalk.yellow : chalk.red;
        console.log(`  ${c.name.padEnd(20)} ${color(bar)}${chalk.gray(empty)} ${Math.round(c.masteryLevel)}%`);
      });
    }

    const engine = new LearningEngine(profile);
    const recommendations = engine.getRecommendations();
    
    if (recommendations.length > 0) {
      console.log(chalk.magenta('\n💡 What to focus on next:\n'));
      recommendations.forEach(r => console.log(`  ${r}`));
    }

    console.log();
  });

program
  .command('reset')
  .description('Reset all learning data (cannot be undone)')
  .action(async () => {
    const { confirm } = await inquirer.prompt([{
      type: 'confirm',
      name: 'confirm',
      message: chalk.red('Are you sure? This will delete all your learning data.'),
      default: false
    }]);

    if (confirm) {
      config.clear();
      console.log(chalk.green('\n✓ All data cleared. Run `sensei init` to start fresh.\n'));
    }
  });

program.parse();
