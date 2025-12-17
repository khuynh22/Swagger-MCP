# Authentication Support

Swagger MCP now includes comprehensive authentication support for generated tool handlers. This guide explains how to configure and use authentication with your API.

## Supported Authentication Types

The generator automatically detects and supports the following authentication types from your Swagger/OpenAPI specification:

### 1. API Key Authentication

API keys can be sent in headers, query parameters, or cookies.

**Swagger 2.0 Example:**
```json
{
  "securityDefinitions": {
    "api_key": {
      "type": "apiKey",
      "name": "X-API-Key",
      "in": "header"
    }
  }
}
```

**OpenAPI 3.0 Example:**
```yaml
components:
  securitySchemes:
    ApiKeyAuth:
      type: apiKey
      in: header
      name: X-API-Key
```

**Environment Variables:**
```bash
API_KEY=your_api_key_here
# Or use auto-generated specific names:
API_KEY_AUTH_TOKEN=your_api_key_here
```

### 2. Bearer Token Authentication

Bearer tokens are typically JWT tokens sent in the Authorization header.

**OpenAPI 3.0 Example:**
```yaml
components:
  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
```

**Environment Variables:**
```bash
BEARER_TOKEN=your_jwt_token_here
# Or use auto-generated specific names:
BEARER_AUTH_TOKEN=your_token_here
```

### 3. Basic Authentication

HTTP Basic authentication using username and password.

**OpenAPI 3.0 Example:**
```yaml
components:
  securitySchemes:
    BasicAuth:
      type: http
      scheme: basic
```

**Environment Variables:**
```bash
API_USERNAME=your_username
API_PASSWORD=your_password
```

### 4. OAuth 2.0 Authentication

OAuth 2.0 access tokens sent in the Authorization header.

**Swagger 2.0 Example:**
```json
{
  "securityDefinitions": {
    "oauth2": {
      "type": "oauth2",
      "flow": "accessCode",
      "authorizationUrl": "https://example.com/oauth/authorize",
      "tokenUrl": "https://example.com/oauth/token",
      "scopes": {
        "read": "Read access",
        "write": "Write access"
      }
    }
  }
}
```

**Environment Variables:**
```bash
OAUTH_ACCESS_TOKEN=your_oauth_access_token_here
```

## How It Works

### 1. Automatic Detection

When you generate tool code using `generateEndpointToolCode`, the generator:

1. **Scans the Swagger spec** for security definitions/schemes
2. **Detects the authentication type** (API Key, Bearer, Basic, OAuth2)
3. **Checks endpoint-level security** requirements
4. **Generates appropriate auth code** in the handler function

### 2. Generated Handler Code

The generated handlers include:

- **Header preparation** with proper authentication
- **Environment variable validation** to ensure credentials are set
- **Error messages** if authentication is not configured
- **Flexible configuration** with fallback environment variable names

**Example Generated Code:**
```typescript
export async function handleGetProjects(input: any) {
  try {
    const baseUrl = process.env.API_BASE_URL || 'http://localhost:3000';

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };

    // Bearer Token Authentication
    const token = process.env.BEARER_AUTH_TOKEN || process.env.BEARER_TOKEN;
    if (!token) {
      throw new Error('Bearer token not configured. Set BEARER_AUTH_TOKEN or BEARER_TOKEN environment variable.');
    }
    headers['Authorization'] = `Bearer ${token}`;

    // ... rest of the handler code
  } catch (error: any) {
    return {
      content: [{ type: "text", text: `Error: ${error.message}` }],
      isError: true
    };
  }
}
```

### 3. Environment Variable Naming

The generator creates environment variable names based on the security scheme name in your Swagger spec:

| Scheme Name in Swagger | Generated Env Var | Fallback Env Var |
|------------------------|-------------------|------------------|
| `bearerAuth` | `BEARER_AUTH_TOKEN` | `BEARER_TOKEN` |
| `apiKey` | `API_KEY_TOKEN` | `API_KEY` |
| `ApiKeyAuth` | `API_KEY_AUTH_TOKEN` | `API_KEY` |
| `oauth2` | `OAUTH2_TOKEN` | `OAUTH_ACCESS_TOKEN` |

## Configuration Guide

### Step 1: Copy the Example Environment File

```bash
cp .env.example .env
```

### Step 2: Configure Your API Base URL

```bash
# Set your API's base URL
API_BASE_URL=https://api.yourservice.com
# Or for local development:
API_BASE_URL=http://localhost:3000
```

### Step 3: Set Authentication Credentials

Based on your API's authentication type, set the appropriate environment variables:

**For API Key:**
```bash
API_KEY=sk_live_abcdef123456
```

**For Bearer Token:**
```bash
BEARER_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**For Basic Auth:**
```bash
API_USERNAME=john.doe
API_PASSWORD=secure_password_123
```

**For OAuth2:**
```bash
OAUTH_ACCESS_TOKEN=ya29.a0AfH6SMC...
```

### Step 4: Generate Tool Code

```bash
# The auth configuration is automatically detected
npx tsx src/services/generateEndpointToolCode.ts
```

## Testing Authentication

### Using the Test Script

The project includes a test for authentication support:

```bash
npm run build
npx tsx tests/test-authentication-support.ts
```

This test will:
1. Load a Swagger spec with authentication
2. Generate tool code for an endpoint
3. Verify authentication parameters are included
4. Save the generated code for inspection

### Manual Testing

1. Generate code for an authenticated endpoint:
```typescript
import generateEndpointToolCode from './src/services/generateEndpointToolCode.js';

const code = await generateEndpointToolCode({
  path: '/api/users',
  method: 'GET',
  swaggerFilePath: './swagger.json'
});

console.log(code);
```

2. Check the generated handler includes authentication code
3. Set the required environment variables
4. Run the handler to test the API call

## Best Practices

### 1. Never Commit Credentials

Always add `.env` to your `.gitignore`:
```gitignore
.env
.env.local
*.key
*.pem
```

### 2. Use Different Credentials Per Environment

```bash
# .env.development
API_BASE_URL=http://localhost:3000
BEARER_TOKEN=dev_token_123

# .env.production
API_BASE_URL=https://api.production.com
BEARER_TOKEN=prod_token_xyz
```

### 3. Rotate Tokens Regularly

- Set up token rotation for production systems
- Use short-lived tokens when possible
- Implement token refresh logic for OAuth2

### 4. Validate Environment Variables on Startup

Add validation in your MCP server initialization:

```typescript
const requiredEnvVars = ['API_BASE_URL', 'BEARER_TOKEN'];
for (const varName of requiredEnvVars) {
  if (!process.env[varName]) {
    throw new Error(`Missing required environment variable: ${varName}`);
  }
}
```

## Troubleshooting

### Error: "Bearer token not configured"

**Solution:** Set the required environment variable:
```bash
export BEARER_TOKEN=your_token_here
```

### Error: "API request failed: 401 Unauthorized"

**Possible causes:**
1. Token is expired - refresh or regenerate
2. Token is invalid - check for typos
3. Wrong authentication type - verify Swagger spec
4. Missing required scopes - check OAuth2 configuration

### Authentication Not Detected

If authentication isn't being included in generated code:

1. **Check Swagger spec** has security definitions:
   ```bash
   # Search for security in your spec
   grep -i "security" swagger.json
   ```

2. **Verify endpoint has security requirements:**
   ```json
   {
     "paths": {
       "/api/users": {
         "get": {
           "security": [{ "bearerAuth": [] }]
         }
       }
     }
   }
   ```

3. **Check generator logs** for authentication detection:
   ```bash
   LOG_LEVEL=debug npm run build
   ```

## Examples

### Complete Example: API with Bearer Auth

**1. Swagger Spec (`api-spec.json`):**
```json
{
  "openapi": "3.0.0",
  "info": {
    "title": "My API",
    "version": "1.0.0"
  },
  "components": {
    "securitySchemes": {
      "bearerAuth": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT"
      }
    }
  },
  "security": [{ "bearerAuth": [] }],
  "paths": {
    "/users": {
      "get": {
        "summary": "Get all users",
        "security": [{ "bearerAuth": [] }],
        "responses": {
          "200": {
            "description": "Success"
          }
        }
      }
    }
  }
}
```

**2. Environment Configuration (`.env`):**
```bash
API_BASE_URL=https://api.example.com
BEARER_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**3. Generate Tool Code:**
```bash
node build/index.js --swagger-url="./api-spec.json"
```

**4. Use with VSCode MCP:**
```json
{
  "mcpServers": {
    "my-api": {
      "command": "node",
      "args": [
        "/path/to/swagger-mcp/build/index.js",
        "--swagger-url=./api-spec.json"
      ],
      "env": {
        "API_BASE_URL": "https://api.example.com",
        "BEARER_TOKEN": "your_token_here"
      }
    }
  }
}
```

## Contributing

If you'd like to add support for additional authentication types or improve the existing implementation:

1. Fork the repository
2. Create a feature branch
3. Add your changes to `src/utils/authConfig.ts`
4. Add tests in `tests/test-authentication-support.ts`
5. Update this documentation
6. Submit a pull request

## Additional Resources

- [OpenAPI Authentication Specification](https://swagger.io/docs/specification/authentication/)
- [HTTP Authentication: Basic and Bearer](https://developer.mozilla.org/en-US/docs/Web/HTTP/Authentication)
- [OAuth 2.0 RFC](https://tools.ietf.org/html/rfc6749)
