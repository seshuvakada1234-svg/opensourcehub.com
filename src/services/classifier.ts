/**
 * Automatic Category Classifier
 * Classifies repositories and models into:
 * - AI Models
 * - AI Agents
 * - Developer Tools
 * - Frameworks
 * - Libraries
 * - Infrastructure
 * - Databases
 * - Runtimes
 */

export type ProjectCategory = 
  | 'AI Models'
  | 'AI Agents'
  | 'Developer Tools'
  | 'Frameworks'
  | 'Libraries'
  | 'Infrastructure'
  | 'Databases'
  | 'Runtimes';

export function classifyItem(name: string, description: string = '', tags: string[] = [], topics: string[] = []): ProjectCategory {
  const text = `${name} ${description} ${tags.join(' ')} ${topics.join(' ')}`.toLowerCase();

  // 1. AI Models
  if (
    text.includes('llm') || text.includes('model') || text.includes('weights') ||
    text.includes('reasoning') || text.includes('transformer') || text.includes('deepseek-r1') ||
    text.includes('llama') || text.includes('gemma') || text.includes('qwen') ||
    text.includes('glm-4') || text.includes('phi-4') || text.includes('mistral')
  ) {
    if (!text.includes('agent') && !text.includes('framework') && !text.includes('cli')) {
      return 'AI Models';
    }
  }

  // 2. AI Agents
  if (
    text.includes('agent') || text.includes('autonomous') || text.includes('autogen') ||
    text.includes('crewai') || text.includes('openhands') || text.includes('roo code') ||
    text.includes('claude code') || text.includes('webui') || text.includes('copilot')
  ) {
    return 'AI Agents';
  }

  // 3. Databases
  if (
    text.includes('database') || text.includes('sql') || text.includes('postgres') ||
    text.includes('vector') || text.includes('redis') || text.includes('chroma') ||
    text.includes('milvus') || text.includes('qdrant') || text.includes('db')
  ) {
    return 'Databases';
  }

  // 4. Runtimes
  if (
    text.includes('runtime') || text.includes('vllm') || text.includes('ollama') ||
    text.includes('engine') || text.includes('tensorrt') || text.includes('lmstudio') ||
    text.includes('wasm') || text.includes('deno') || text.includes('bun')
  ) {
    return 'Runtimes';
  }

  // 5. Infrastructure
  if (
    text.includes('kubernetes') || text.includes('k8s') || text.includes('docker') ||
    text.includes('pingora') || text.includes('proxy') || text.includes('cloud') ||
    text.includes('infra') || text.includes('networking') || text.includes('mesh')
  ) {
    return 'Infrastructure';
  }

  // 6. Frameworks
  if (
    text.includes('framework') || text.includes('react') || text.includes('pytorch') ||
    text.includes('tensorflow') || text.includes('next.js') || text.includes('express') ||
    text.includes('langchain') || text.includes('llama-index')
  ) {
    return 'Frameworks';
  }

  // 7. Developer Tools
  if (
    text.includes('vscode') || text.includes('editor') || text.includes('cli') ||
    text.includes('tool') || text.includes('compiler') || text.includes('linter') ||
    text.includes('typescript') || text.includes('git')
  ) {
    return 'Developer Tools';
  }

  // 8. Default fallback to Libraries
  return 'Libraries';
}
