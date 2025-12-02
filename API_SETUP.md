# Arrest Records API Setup Guide

This app supports multiple arrest records API providers. Configure at least one API key to get real arrest data.

## Available API Providers

### 1. RapidAPI Jailbase (Recommended for Quick Start)
- **URL**: https://rapidapi.com/jailbase/api/jailbase
- **Coverage**: Multiple states
- **Pricing**: Free tier available, paid plans for higher limits
- **Setup**: 
  1. Sign up at RapidAPI
  2. Subscribe to Jailbase API
  3. Copy your API key
  4. Add to `.env`: `RAPIDAPI_KEY=your_key_here`

### 2. ArrestAPI
- **URL**: https://arrestapi.com
- **Coverage**: California only (all 58 counties)
- **Pricing**: Paid service
- **Setup**:
  1. Sign up at ArrestAPI
  2. Get your API key
  3. Add to `.env`: `ARREST_API_KEY=your_key_here`

### 3. DataDoesIt
- **URL**: https://datadoesit.com
- **Coverage**: Comprehensive (all US states)
- **Pricing**: Paid service
- **Setup**:
  1. Sign up at DataDoesIt
  2. Get your API key
  3. Add to `.env`: `DATADOESIT_API_KEY=your_key_here`

## Configuration

1. Create or edit `.env` file in the project root:

```env
# RapidAPI Jailbase (recommended for quick start)
RAPIDAPI_KEY=your_rapidapi_key_here

# ArrestAPI (California only)
ARREST_API_KEY=your_arrestapi_key_here

# DataDoesIt (most comprehensive)
DATADOESIT_API_KEY=your_datadoesit_key_here
```

2. Restart your dev server after adding API keys

3. The app will automatically select the best available provider:
   - DataDoesIt (if configured) - most comprehensive
   - ArrestAPI (if configured and searching CA) - California only
   - RapidAPI (if configured) - fallback

## Testing Your API Keys

Check API status in your browser console or by calling:
```
GET /rpc/arrestApi.status
```

## Usage

The app will automatically use the configured APIs. No code changes needed - just add your API keys to `.env`!

## Troubleshooting

- **"No API provider available"**: Add at least one API key to `.env`
- **"Rate limit exceeded"**: Upgrade your API plan or wait for rate limit reset
- **"API error"**: Check your API key is correct and your subscription is active

