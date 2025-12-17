# Contributing to Swagger MCP

Thank you for your interest in contributing to Swagger MCP! This document provides guidelines and instructions for contributing to the project.

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for everyone.

## How to Contribute

### Reporting Issues

If you find a bug or have a feature request:

1. **Check existing issues** to avoid duplicates
2. **Create a new issue** with a clear title and description
3. **Include details**:
   - Steps to reproduce (for bugs)
   - Expected vs actual behavior
   - Your environment (OS, Node version, etc.)
   - Relevant code snippets or error messages

### Suggesting Enhancements

We welcome suggestions for new features! Please:

1. **Check the [TODO.md](./TODO.md)** to see if it's already planned
2. **Open an issue** describing:
   - The problem you're trying to solve
   - Your proposed solution
   - Any alternative solutions you considered
   - Examples of how it would be used

### Pull Requests

#### Before You Start

1. **Fork the repository** to your GitHub account
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/YOUR-USERNAME/swagger-mcp.git
   cd swagger-mcp
   ```
3. **Add upstream remote**:
   ```bash
   git remote add upstream https://github.com/readingdancer/swagger-mcp.git
   ```
4. **Create a branch** for your changes:
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/your-bug-fix
   ```

#### Development Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Create environment file**:
   ```bash
   cp .env.example .env
   ```

3. **Build the project**:
   ```bash
   npm run build
   ```

4. **Run tests**:
   ```bash
   npm test
   ```

#### Making Changes

1. **Write clean, readable code**:
   - Follow existing code style
   - Use TypeScript types
   - Add comments for complex logic
   - Keep functions small and focused

2. **Write tests**:
   - Add tests for new features
   - Update tests for modified features
   - Ensure all tests pass: `npm test`

3. **Update documentation**:
   - Update README.md if needed
   - Add JSDoc comments to functions
   - Update TODO.md to track progress
   - Create/update relevant .md files

4. **Commit your changes**:
   ```bash
   git add .
   git commit -m "type: brief description"
   ```

#### Commit Message Format

Use conventional commits format:

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `test:` - Adding or updating tests
- `refactor:` - Code refactoring
- `style:` - Code style changes (formatting, etc.)
- `chore:` - Maintenance tasks

Examples:
```
feat: add support for OAuth2 authentication
fix: handle missing swagger definitions gracefully
docs: update authentication guide with examples
test: add tests for bearer token auth
```

#### Submitting Your Pull Request

1. **Update your branch** with latest upstream changes:
   ```bash
   git fetch upstream
   git rebase upstream/master
   ```

2. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```

3. **Create Pull Request** on GitHub:
   - Go to the original repository
   - Click "New Pull Request"
   - Select your fork and branch
   - Fill in the PR template:
     - **Title**: Clear, descriptive title
     - **Description**: What changes you made and why
     - **Related Issues**: Reference any related issues (#123)
     - **Testing**: How you tested your changes
     - **Screenshots**: If applicable

4. **Respond to feedback**:
   - Address review comments
   - Make requested changes
   - Push updates to your branch

## Development Guidelines

### Project Structure

```
swagger-mcp/
├── src/
│   ├── index.ts              # Main MCP server
│   ├── tools/                # MCP tool definitions and handlers
│   ├── services/             # Business logic
│   ├── utils/                # Utility functions
│   └── prompts/              # MCP prompts
├── tests/                    # Test files
├── build/                    # Compiled output (gitignored)
└── swagger-cache/            # Cached swagger files (gitignored)
```

### Coding Standards

#### TypeScript

- Use explicit types, avoid `any` when possible
- Export interfaces for public APIs
- Use async/await instead of promises
- Handle errors appropriately

Example:
```typescript
export interface MyInterface {
  name: string;
  value: number;
}

export async function myFunction(param: MyInterface): Promise<string> {
  try {
    // Implementation
    return result;
  } catch (error: any) {
    logger.error(`Error in myFunction: ${error.message}`);
    throw error;
  }
}
```

#### Logging

Use the logger utility:
```typescript
import logger from './utils/logger.js';

logger.info('Information message');
logger.warn('Warning message');
logger.error('Error message');
logger.debug('Debug message');
```

#### Authentication

When working with authentication:
- Use the `authConfig.ts` utility
- Support environment variables
- Provide clear error messages
- Document required configuration

### Testing

#### Running Tests

```bash
# Run all tests
npm test

# Run specific test
npx tsx tests/test-authentication-support.ts

# Run with inspector for debugging
npm run inspector
```

#### Writing Tests

Place tests in the `tests/` directory:

```typescript
import assert from 'assert';
import myFunction from '../src/services/myFunction.js';

async function testMyFunction(): Promise<void> {
  console.log('Testing myFunction...');

  const result = await myFunction(input);

  assert(result === expected, 'Result should match expected value');
  console.log('✅ Test passed');
}

testMyFunction().catch(console.error);
```

### Documentation

#### Code Comments

- Add JSDoc comments to exported functions
- Explain **why**, not just **what**
- Include parameter and return type descriptions

Example:
```typescript
/**
 * Extract authentication configuration from Swagger/OpenAPI definition
 * Supports both Swagger 2.0 (securityDefinitions) and OpenAPI 3.0 (securitySchemes)
 * @param swaggerDefinition The Swagger/OpenAPI definition object
 * @returns Array of authentication configurations
 */
export function extractAuthConfig(swaggerDefinition: any): AuthConfig[] {
  // Implementation
}
```

#### README Updates

When adding features, update:
- Feature list
- Configuration section
- Usage examples
- Any relevant sections

## Areas for Contribution

Check [TODO.md](./TODO.md) for current tasks. Here are some areas where we especially welcome contributions:

### Easy / Good First Issues

- Improve documentation
- Add more test coverage
- Fix typos or formatting
- Add examples
- Improve error messages

### Medium Complexity

- Improve error handling
- Add support for file uploads/downloads
- Enhance authentication support
- Add validation improvements
- Performance optimizations

### Advanced

- Add support for multiple transport modes (SSE, StreamableHTTP)
- Implement complete project scaffolding
- Add Zod validation
- Support for complex authentication flows
- Web UI for testing

## Getting Help

- **Questions?** Open a GitHub issue with the "question" label
- **Stuck?** Comment on your PR and tag maintainers
- **Discussion?** Open a GitHub Discussion

## Recognition

Contributors will be:
- Listed in the project's contributors page
- Mentioned in release notes
- Credited in relevant documentation

## License

By contributing to Swagger MCP, you agree that your contributions will be licensed under the MIT License.

## Thank You!

Your contributions make this project better for everyone. We appreciate your time and effort! 🎉
