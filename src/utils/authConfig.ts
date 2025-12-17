/**
 * Authentication Configuration Utility
 * Extracts and manages authentication configuration from Swagger definitions
 */

import logger from './logger.js';

export interface AuthConfig {
  type: 'none' | 'apiKey' | 'bearer' | 'basic' | 'oauth2';
  scheme?: string;
  name?: string;
  in?: 'header' | 'query' | 'cookie';
  bearerFormat?: string;
  flows?: any;
  description?: string;
  envVar?: string;
}

/**
 * Extract authentication configuration from Swagger/OpenAPI definition
 * Supports both Swagger 2.0 (securityDefinitions) and OpenAPI 3.0 (securitySchemes)
 * @param swaggerDefinition The Swagger/OpenAPI definition object
 * @returns Array of authentication configurations
 */
export function extractAuthConfig(swaggerDefinition: any): AuthConfig[] {
  const authConfigs: AuthConfig[] = [];

  // Check for OpenAPI 3.0 security schemes
  if (swaggerDefinition.components?.securitySchemes) {
    const schemes = swaggerDefinition.components.securitySchemes;
    for (const [name, scheme] of Object.entries(schemes)) {
      authConfigs.push(parseSecurityScheme(name, scheme as any));
    }
  }

  // Check for Swagger 2.0 security definitions
  if (swaggerDefinition.securityDefinitions) {
    const definitions = swaggerDefinition.securityDefinitions;
    for (const [name, definition] of Object.entries(definitions)) {
      authConfigs.push(parseSecurityDefinition(name, definition as any));
    }
  }

  // If no auth is defined, return a "none" config
  if (authConfigs.length === 0) {
    authConfigs.push({
      type: 'none',
      description: 'No authentication required'
    });
  }

  return authConfigs;
}

/**
 * Parse OpenAPI 3.0 security scheme
 */
function parseSecurityScheme(name: string, scheme: any): AuthConfig {
  let authType: AuthConfig['type'] = 'none';
  const schemeType = scheme.type?.toLowerCase();

  // Determine auth type
  if (schemeType === 'apikey') {
    authType = 'apiKey';
  } else if (schemeType === 'http') {
    if (scheme.scheme?.toLowerCase() === 'bearer') {
      authType = 'bearer';
    } else if (scheme.scheme?.toLowerCase() === 'basic') {
      authType = 'basic';
    }
  } else if (schemeType === 'oauth2') {
    authType = 'oauth2';
  }

  const config: AuthConfig = {
    type: authType,
    description: scheme.description,
    envVar: generateEnvVarName(name)
  };

  // Add type-specific properties
  if (authType === 'apiKey') {
    config.name = scheme.name;
    config.in = scheme.in;
  } else if (authType === 'bearer' || authType === 'basic') {
    config.scheme = scheme.scheme;
    if (authType === 'bearer') {
      config.bearerFormat = scheme.bearerFormat;
    }
  } else if (authType === 'oauth2') {
    config.flows = scheme.flows;
  }

  return config;
}

/**
 * Parse Swagger 2.0 security definition
 */
function parseSecurityDefinition(name: string, definition: any): AuthConfig {
  let authType: AuthConfig['type'] = 'none';
  const defType = definition.type?.toLowerCase();

  // Determine auth type
  if (defType === 'apikey') {
    authType = 'apiKey';
  } else if (defType === 'basic') {
    authType = 'basic';
  } else if (defType === 'oauth2') {
    authType = 'oauth2';
  }

  const config: AuthConfig = {
    type: authType,
    description: definition.description,
    envVar: generateEnvVarName(name)
  };

  // Add type-specific properties
  if (authType === 'apiKey') {
    config.name = definition.name;
    config.in = definition.in;
  } else if (authType === 'oauth2') {
    config.flows = {
      [definition.flow]: {
        authorizationUrl: definition.authorizationUrl,
        tokenUrl: definition.tokenUrl,
        scopes: definition.scopes
      }
    };
  }

  return config;
}

/**
 * Generate environment variable name from auth scheme name
 * Example: "bearerAuth" -> "BEARER_AUTH_TOKEN"
 */
function generateEnvVarName(name: string): string {
  // Convert camelCase or PascalCase to SNAKE_CASE
  const snakeCase = name
    .replace(/([A-Z])/g, '_$1')
    .toUpperCase()
    .replace(/^_/, '');

  return `${snakeCase}_TOKEN`;
}

/**
 * Get the primary authentication config (first one defined)
 * @param swaggerDefinition The Swagger/OpenAPI definition object
 * @returns The primary auth config or null
 */
export function getPrimaryAuthConfig(swaggerDefinition: any): AuthConfig | null {
  const configs = extractAuthConfig(swaggerDefinition);
  return configs.length > 0 ? configs[0] : null;
}

/**
 * Check if an endpoint requires authentication
 * @param endpoint The endpoint object from Swagger
 * @returns True if authentication is required
 */
export function requiresAuth(endpoint: any): boolean {
  // Check if endpoint has security requirements
  if (endpoint.security && endpoint.security.length > 0) {
    return true;
  }

  // Check for authentication-related parameters
  if (endpoint.parameters) {
    const hasAuthParam = endpoint.parameters.some((param: any) => {
      if (param.in === 'header') {
        const name = param.name?.toLowerCase();
        return name === 'authorization' || name === 'x-api-key' || name?.includes('auth');
      }
      return false;
    });
    if (hasAuthParam) {
      return true;
    }
  }

  return false;
}

/**
 * Generate authentication code snippet for handler functions
 * @param authConfig The authentication configuration
 * @returns TypeScript code for authentication
 */
export function generateAuthCode(authConfig: AuthConfig): string {
  if (authConfig.type === 'none') {
    return '// No authentication required';
  }

  let code = '';

  switch (authConfig.type) {
    case 'apiKey':
      if (authConfig.in === 'header') {
        code = `    // API Key Authentication
    const apiKey = process.env.${authConfig.envVar} || process.env.API_KEY;
    if (!apiKey) {
      throw new Error('API key not configured. Set ${authConfig.envVar} or API_KEY environment variable.');
    }
    headers['${authConfig.name || 'X-API-Key'}'] = apiKey;`;
      } else if (authConfig.in === 'query') {
        code = `    // API Key Authentication (Query Parameter)
    const apiKey = process.env.${authConfig.envVar} || process.env.API_KEY;
    if (!apiKey) {
      throw new Error('API key not configured. Set ${authConfig.envVar} or API_KEY environment variable.');
    }
    params['${authConfig.name || 'api_key'}'] = apiKey;`;
      }
      break;

    case 'bearer':
      code = `    // Bearer Token Authentication
    const token = process.env.${authConfig.envVar} || process.env.BEARER_TOKEN;
    if (!token) {
      throw new Error('Bearer token not configured. Set ${authConfig.envVar} or BEARER_TOKEN environment variable.');
    }
    headers['Authorization'] = \`Bearer \${token}\`;`;
      break;

    case 'basic':
      code = `    // Basic Authentication
    const username = process.env.API_USERNAME;
    const password = process.env.API_PASSWORD;
    if (!username || !password) {
      throw new Error('Basic auth credentials not configured. Set API_USERNAME and API_PASSWORD environment variables.');
    }
    const credentials = Buffer.from(\`\${username}:\${password}\`).toString('base64');
    headers['Authorization'] = \`Basic \${credentials}\`;`;
      break;

    case 'oauth2':
      code = `    // OAuth2 Authentication
    const accessToken = process.env.${authConfig.envVar} || process.env.OAUTH_ACCESS_TOKEN;
    if (!accessToken) {
      throw new Error('OAuth2 token not configured. Set ${authConfig.envVar} or OAUTH_ACCESS_TOKEN environment variable.');
    }
    headers['Authorization'] = \`Bearer \${accessToken}\`;`;
      break;
  }

  return code;
}

/**
 * Generate environment variable documentation
 * @param authConfigs Array of authentication configurations
 * @returns Markdown documentation for environment variables
 */
export function generateAuthEnvDocs(authConfigs: AuthConfig[]): string {
  if (authConfigs.length === 0 || authConfigs[0].type === 'none') {
    return '# No authentication required';
  }

  let docs = '# Authentication Environment Variables\n\n';

  for (const config of authConfigs) {
    if (config.type === 'none') continue;

    docs += `## ${config.type.toUpperCase()}\n`;
    if (config.description) {
      docs += `${config.description}\n\n`;
    }

    switch (config.type) {
      case 'apiKey':
        docs += `Set the following environment variable:\n`;
        docs += `- \`${config.envVar}\` or \`API_KEY\`: Your API key\n\n`;
        break;

      case 'bearer':
        docs += `Set the following environment variable:\n`;
        docs += `- \`${config.envVar}\` or \`BEARER_TOKEN\`: Your bearer token\n\n`;
        break;

      case 'basic':
        docs += `Set the following environment variables:\n`;
        docs += `- \`API_USERNAME\`: Your username\n`;
        docs += `- \`API_PASSWORD\`: Your password\n\n`;
        break;

      case 'oauth2':
        docs += `Set the following environment variable:\n`;
        docs += `- \`${config.envVar}\` or \`OAUTH_ACCESS_TOKEN\`: Your OAuth2 access token\n\n`;
        break;
    }
  }

  return docs;
}

export default {
  extractAuthConfig,
  getPrimaryAuthConfig,
  requiresAuth,
  generateAuthCode,
  generateAuthEnvDocs
};
