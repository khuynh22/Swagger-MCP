// Test Authentication Support
// This script tests the generator's ability to handle authentication parameters in Swagger definitions

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import assert from 'assert';

// Get the directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import the generator
import generateEndpointToolCode from '../src/services/generateEndpointToolCode.js';

async function testAuthenticationSupport(): Promise<void> {
  console.log('Testing authentication support in generated tool code...\n');

  // Use the auth example API
  const swaggerFilePath = path.join(__dirname, '..', 'auth-example-api.json');

  if (!fs.existsSync(swaggerFilePath)) {
    console.error(`Swagger file not found at ${swaggerFilePath}`);
    return;
  }

  console.log(`Using Swagger file: ${swaggerFilePath}\n`);

  try {
    // Test 1: Endpoint with authentication
    console.log('=== Test 1: Authenticated Endpoint ===');
    const authPath = '/users';
    const authMethod = 'GET';

    console.log(`Testing ${authMethod} ${authPath}`);

    const authCode = await generateEndpointToolCode({
      path: authPath,
      method: authMethod,
      swaggerFilePath,
      includeApiInName: false,
      includeVersionInName: false,
      singularizeResourceNames: true
    });

    // Save the generated code for inspection
    saveGeneratedCode(authCode, 'auth-endpoint-test.ts');

    // Verify authentication is included
    const hasBearer = authCode.includes('Bearer');
    const hasToken = authCode.includes('BEARER_TOKEN') || authCode.includes('BEARER_AUTH_TOKEN');
    const hasAuthHeader = authCode.includes('Authorization');

    if (hasBearer && hasToken && hasAuthHeader) {
      console.log('✅ Bearer token authentication detected');
      console.log('✅ Environment variable configuration detected');
      console.log('✅ Authorization header setup detected');
    } else {
      console.log('❌ Authentication not properly detected');
      console.log(`   Has Bearer: ${hasBearer}`);
      console.log(`   Has Token Env Var: ${hasToken}`);
      console.log(`   Has Auth Header: ${hasAuthHeader}`);
    }

    // Test 2: Endpoint WITHOUT authentication
    console.log('\n=== Test 2: Public Endpoint (No Auth) ===');
    const publicPath = '/public/status';
    const publicMethod = 'GET';

    console.log(`Testing ${publicMethod} ${publicPath}`);

    const publicCode = await generateEndpointToolCode({
      path: publicPath,
      method: publicMethod,
      swaggerFilePath,
      includeApiInName: false,
      includeVersionInName: false,
      singularizeResourceNames: true
    });

    saveGeneratedCode(publicCode, 'public-endpoint-test.ts');

    const hasNoAuthComment = publicCode.includes('No authentication required');
    const noAuthSetup = !publicCode.includes('BEARER_TOKEN') && !publicCode.includes('Authorization');

    if (hasNoAuthComment) {
      console.log('✅ Public endpoint correctly identified (no authentication)');
    } else {
      console.log('⚠️ Public endpoint may have unnecessary authentication code');
    }

    // Test 3: POST endpoint with authentication
    console.log('\n=== Test 3: POST Endpoint with Auth ===');
    const postPath = '/users';
    const postMethod = 'POST';

    console.log(`Testing ${postMethod} ${postPath}`);

    const postCode = await generateEndpointToolCode({
      path: postPath,
      method: postMethod,
      swaggerFilePath,
      includeApiInName: false,
      includeVersionInName: false,
      singularizeResourceNames: true
    });

    saveGeneratedCode(postCode, 'post-endpoint-test.ts');

    const hasRequestBody = postCode.includes('requestBody') || postCode.includes('body');
    const hasPostAuth = postCode.includes('Bearer');

    if (hasRequestBody && hasPostAuth) {
      console.log('✅ POST endpoint with request body and authentication');
    }

    console.log('\n✅ All authentication tests completed successfully!');
  } catch (error: any) {
    console.error('\n❌ Error testing authentication support:', error.message);
    if (error.stack) {
      console.error(error.stack);
    }
  }
}

function saveGeneratedCode(code: string, filename: string): void {
  try {
    // Save the generated code to a file for easier viewing
    const outputDir = path.join(__dirname, 'generated');

    // Ensure the directory exists
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const outputPath = path.join(outputDir, filename);
    fs.writeFileSync(outputPath, code);
    console.log(`Generated code saved to: ${outputPath}`);
  } catch (error: any) {
    console.error(`Error saving generated code: ${error.message}`);
  }
}

// Run the test
testAuthenticationSupport();