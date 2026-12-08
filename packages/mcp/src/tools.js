import { listEras, getEraSpec, getComponentTool, listComponentsTool } from './tools/catalog.js';
import { installTool } from './tools/install.js';
import { findRecipeTool, recommendTool } from './tools/recommend.js';
import { pin, eraIds } from './tools/shared.js';
import { validateMarkup } from './validate.js';

export { listEras, getEraSpec, getComponentTool, listComponentsTool, installTool, findRecipeTool, recommendTool };

export function validateTool({ markup, era, detail, recipe } = {}) {
  if (typeof markup !== 'string') return pin({ error: 'markup must be a string' });
  if (markup.length > 200000) return pin({ error: 'markup exceeds 200000 characters' });
  return validateMarkup(markup, era, { detail, recipe });
}

export const TOOL_DEFS = [
  {
    name: 'list_eras',
    description: 'List era ids and one-line descriptions. detail=full adds neverDo and bestFit.',
    inputSchema: {
      type: 'object',
      properties: {
        detail: { type: 'string', enum: ['default', 'full'], description: 'full returns neverDo and bestFit' },
      },
    },
  },
  {
    name: 'get_era_spec',
    description: 'Compact era card (10–20 lines) + neverDo. detail=full for axes/fonts.',
    inputSchema: {
      type: 'object',
      required: ['era'],
      properties: {
        era: { type: 'string', description: eraIds().join(' | ') },
        detail: { type: 'string', enum: ['default', 'full'] },
      },
    },
  },
  {
    name: 'list_components',
    description: 'Component ids. Pass query to get one HTML snippet and up to four other names.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Widget name or purpose. Omit to list ids only.' },
      },
    },
  },
  {
    name: 'get_component',
    description: 'Canonical HTML + CSS import for a widget. Small by default.',
    inputSchema: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string' },
        era: { type: 'string' },
        framework: { type: 'string', description: 'html (default). react reserved.' },
        detail: { type: 'string', enum: ['default', 'full'] },
      },
    },
  },
  {
    name: 'install',
    description: 'Install packed packages from a checkout, or copy CSS and era-elements.js.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        target: { type: 'string', enum: ['npm', 'registry', 'shadcn', 'copy', 'copy-in'] },
      },
    },
  },
  {
    name: 'recommend',
    description: 'Era, fidelity, and a recipe brief (sections, components, layout, a11y). Hero HTML when the page is not whisper. The card path is optional.',
    inputSchema: {
      type: 'object',
      required: ['description'],
      properties: { description: { type: 'string' } },
    },
  },
  {
    name: 'find_recipe',
    description:
      'Rank recipes. The first hit is a full brief. Later hits are id, era, fidelity, and a card path.',
    inputSchema: {
      type: 'object',
      required: ['query'],
      properties: {
        query: { type: 'string', description: 'What the site is, in plain language.' },
      },
    },
  },
  {
    name: 'validate',
    description: 'Exact change-X-to-Y fixes. Pass recipe to check required widgets and a single h1.',
    inputSchema: {
      type: 'object',
      required: ['markup'],
      properties: {
        markup: { type: 'string' },
        era: { type: 'string' },
        recipe: { type: 'string', description: 'Recipe id. Checks required components and one h1.' },
        detail: { type: 'string', enum: ['default', 'full'] },
      },
    },
  },
];

export function dispatch(name, args = {}) {
  try {
    switch (name) {
      case 'list_eras':
        return listEras(args);
      case 'list_components':
        return listComponentsTool(args);
      case 'get_era_spec':
        return getEraSpec(args);
      case 'get_component':
        return getComponentTool(args);
      case 'install':
        return installTool(args);
      case 'recommend':
        return recommendTool(args);
      case 'find_recipe':
        return findRecipeTool(args);
      case 'validate':
        return validateTool(args);
      default:
        return pin({
          error: `Unknown tool "${name}"`,
          isError: true,
          change: 'change tool to list_eras|list_components|get_era_spec|get_component|install|recommend|find_recipe|validate',
        });
    }
  } catch (error) {
    return pin({ error: error instanceof Error ? error.message : String(error), isError: true });
  }
}
