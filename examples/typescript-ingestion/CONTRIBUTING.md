# Contributing to DataHub TypeScript Ingestion Examples

Thank you for your interest in improving the DataHub TypeScript ingestion examples!

## How to Contribute

### Reporting Issues

If you find bugs or have suggestions:

1. Check existing issues first
2. Open a new issue with:
   - Clear description of the problem
   - Steps to reproduce
   - Expected vs actual behavior
   - Your environment (Node.js version, OS, etc.)

### Submitting Changes

1. Fork the DataHub repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Development Guidelines

### Code Style

This project follows these conventions:

**TypeScript**:
- Use strict type checking (no `any` types)
- Add JSDoc comments for public functions
- Use async/await instead of callbacks
- Handle errors explicitly

**Formatting**:
```bash
# Format code
npm run format

# Check linting
npm run lint
```

### Testing Changes

Before submitting, test:

1. **Start fresh DataHub**:
   ```bash
   make clean
   make start
   ```

2. **Wait for services**:
   ```bash
   make ps
   ```

3. **Run all examples**:
   ```bash
   make example-all
   ```

4. **Verify in UI**:
   - Check http://localhost:9002
   - Confirm metadata appears correctly

### Adding New Examples

When adding a new example:

1. Create file in `src/examples/`:
   ```typescript
   // src/examples/your-example.ts
   import { DataHubRestClient } from '../client/datahub-rest-client';

   async function main() {
     // Your example code
   }

   main().catch((error) => {
     console.error('Error:', error);
     process.exit(1);
   });
   ```

2. Add npm script to `package.json`:
   ```json
   "scripts": {
     "example:your-feature": "ts-node src/examples/your-example.ts"
   }
   ```

3. Add to Makefile:
   ```makefile
   example-your-feature:
       npm run example:your-feature
   ```

4. Document in README.md

### Documentation Standards

- Keep README.md up to date
- Add JSDoc comments to public APIs
- Include examples in code comments
- Use clear, concise language
- Test all code examples

## Project Structure

```
typescript-ingestion/
├── src/
│   ├── client/          # API client implementations
│   ├── utils/           # Utility functions (URN builders, etc.)
│   └── examples/        # Runnable example scripts
├── docker-compose.yml   # Local DataHub setup
├── README.md           # Main documentation
└── GETTING_STARTED.md  # Beginner guide
```

## Commit Messages

Follow Conventional Commits format:

```
feat(examples): add dashboard ingestion example
fix(client): handle connection timeout errors
docs(readme): update GraphQL API section
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `refactor`: Code refactoring
- `test`: Test additions/changes

## Questions?

- Open an issue for questions
- Join DataHub Slack: https://datahubspace.slack.com/
- Check DataHub docs: https://datahubproject.io/docs/

Thank you for contributing! 🎉
