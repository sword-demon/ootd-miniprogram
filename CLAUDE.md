# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a WeChat Mini Program called "OOTD" (Outfit of the Day) that provides outfit recommendations based on weather conditions. The app features user onboarding, weather-based styling suggestions, and a personalized experience.

## Project Structure

The main codebase is located in the `ootd/` directory with the following structure:

- `app.js` - Main application entry point with launch logic and global data
- `app.json` - Application configuration including pages, tabBar, and window settings
- `pages/` - All page components following WeChat Mini Program conventions
  - `onboard/` - User onboarding flow (location, gender, style preferences)
  - `index/` - Main OOTD page with weather display and outfit generation
  - `profile/` - User profile page
  - `logs/` - Application logs page
- `utils/` - Utility functions (currently contains date formatting)

## Development Commands

This is a WeChat Mini Program project that doesn't use npm or traditional build tools. Development is done through WeChat Developer Tools:

1. Open WeChat Developer Tools
2. Import the `ootd/` directory as the project root
3. The `project.config.json` file contains all build and development settings
4. No additional build commands are required - the WeChat Developer Tools handle compilation

### Backend API Server

A Node.js Express server is available in the `server/` directory:

1. Navigate to `server/` directory
2. Install dependencies: `npm install`
3. Configure `.env` file with your `COZE_TOKEN`
4. Start development server: `npm run dev`

### Network Configuration

For local development, the mini-program is configured with `"urlCheck": false` in `project.config.json` to allow localhost requests.

**For production deployment:**
- Configure request domain whitelist in WeChat Mini Program Admin Console
- Add your production API domain to the allowed list
- Remove `"urlCheck": false` from project config

## Architecture Details

### Application Flow
1. App launches in `app.js` with onboarding check
2. If user hasn't completed onboarding, redirects to `/pages/onboard/onboard`
3. Onboarding collects: location, gender, style preferences
4. Main app shows weather data and generates OOTD recommendations
5. Tab navigation between OOTD page and profile page

### Key Features
- **Onboarding**: Multi-step process collecting user preferences stored in local storage
- **Weather Integration**: Displays current weather and 7-day forecast (mock data currently)
- **Style Selection**: Users can select from predefined style tags
- **Local Storage**: User data persisted using `wx.getStorageSync/setStorageSync`

### WeChat Mini Program Specifics
- Uses WeChat's component framework (`componentFramework: "glass-easel"`)
- Follows WeChat's page lifecycle methods (`onLoad`, `onShow`, `onHide`, `onUnload`)
- Uses WeChat APIs (`wx.login`, `wx.getStorageSync`, `wx.showToast`, etc.)
- Configuration managed through `project.config.json` with appid: `wxc0aceaae9f7d8c2e`

### Data Storage
- User onboarding status: `ootd_onboarded` (boolean)
- User preferences: `ootd_user_info` (object with city, gender, description, tags)
- Application logs: `logs` (array of timestamps)

## Code Conventions

- JavaScript files use standard WeChat Mini Program `Page()` and `App()` constructors
- Indentation: 2 spaces (configured in `project.config.json`)
- File naming follows WeChat conventions (lowercase with hyphens)
- Each page has corresponding `.js`, `.wxml`, `.wxss`, and `.json` files

## Important Notes

- No package.json or node_modules - this is a pure WeChat Mini Program
- No traditional testing framework - testing done through WeChat Developer Tools
- The `prototype/` directory appears to contain earlier development artifacts
- Weather data is currently mocked - no real API integration yet
- OOTD generation is simulated with setTimeout delays