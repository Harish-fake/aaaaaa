# Contributing to Loan Tracker App

Thank you for your interest in contributing to the Loan Tracker App! This document provides guidelines for contributing to this project.

## Getting Started

1. **Fork the Repository**
   - Click the "Fork" button at the top right of this repository
   - Clone your forked repository to your local machine:
     ```bash
     git clone https://github.com/YOUR_USERNAME/loan-tracker-app.git
     cd loan-tracker-app
     ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Set Up Environment Variables**
   - Copy the `.env.example` file to `.env` (if provided)
   - Add your Supabase credentials and other required environment variables

4. **Run the Development Server**
   ```bash
   npm start
   ```

## Development Workflow

### Creating a New Branch

Always create a new branch for your work:
```bash
git checkout -b feature/your-feature-name
```

Branch naming conventions:
- `feature/` - New features
- `bugfix/` - Bug fixes
- `hotfix/` - Urgent fixes
- `docs/` - Documentation updates

### Making Changes

1. Make your changes in your feature branch
2. Test your changes thoroughly
3. Follow the existing code style and conventions
4. Write clear, descriptive commit messages

### Commit Message Guidelines

Use clear and descriptive commit messages:
- `feat: add new loan application form`
- `fix: resolve login authentication issue`
- `docs: update README with setup instructions`
- `style: format code according to standards`
- `refactor: restructure dashboard components`

### Submitting a Pull Request

1. **Update Your Branch**
   ```bash
   git fetch origin
   git rebase origin/master
   ```

2. **Push Your Changes**
   ```bash
   git push origin feature/your-feature-name
   ```

3. **Create a Pull Request**
   - Go to the original repository on GitHub
   - Click "New Pull Request"
   - Select your branch
   - Fill out the PR template with:
     - Description of changes
     - Related issue number (if applicable)
     - Screenshots (for UI changes)
     - Testing steps

4. **Code Review**
   - Wait for maintainers to review your PR
   - Address any requested changes
   - Once approved, your PR will be merged

## Code Style Guidelines

- Use **consistent indentation** (2 spaces)
- Follow **React Native** and **JavaScript/ES6+** best practices
- Use **meaningful variable and function names**
- Add **comments** for complex logic
- Keep components **small and focused**
- Use **functional components** with hooks

## Project Structure

```
src/
├── components/       # Reusable components
│   ├── admin/       # Admin-specific components
│   ├── auth/        # Authentication components
│   ├── common/      # Shared components
│   ├── officer/     # Officer-specific components
│   └── user/        # User-specific components
├── config/          # Configuration files
├── services/        # API services
└── utils/           # Utility functions
```

## Testing

- Test your changes on both iOS and Android (if possible)
- Test different user roles (admin, officer, user)
- Ensure no breaking changes to existing functionality
- Test edge cases and error handling

## Reporting Issues

When reporting issues, please include:
- Clear description of the problem
- Steps to reproduce
- Expected behavior
- Actual behavior
- Screenshots (if applicable)
- Device/OS information
- Error messages or logs

## Questions?

If you have questions or need help, feel free to:
- Open an issue for discussion
- Reach out to the maintainers
- Check existing issues and PRs for similar topics

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them learn
- Focus on constructive feedback
- Assume good intentions

Thank you for contributing! 🎉
