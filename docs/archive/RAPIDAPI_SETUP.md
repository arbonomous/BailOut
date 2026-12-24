# Step-by-Step: RapidAPI Jailbase Setup

Follow these steps to get your free API key for arrest records.

## Step 1: Sign Up for RapidAPI

1. Go to **https://rapidapi.com**
2. Click **"Sign Up"** in the top right corner
3. Choose one of these sign-up methods:
   - Sign up with Google (fastest)
   - Sign up with GitHub
   - Sign up with email
4. Complete the sign-up process
5. Verify your email if required

## Step 2: Find the Jailbase API

1. Once logged in, go to the search bar at the top
2. Type: **"jailbase"**
3. Click on **"Jailbase"** from the search results
   - Or go directly to: **https://rapidapi.com/jailbase/api/jailbase**

## Step 3: Subscribe to the API

1. On the Jailbase API page, you'll see subscription plans
2. Look for the **"Basic"** or **"Free"** plan (usually on the left)
3. Click **"Subscribe"** or **"Select Plan"** on the free tier
4. Review the plan details:
   - Free tier usually includes: 100-500 requests/month
   - Rate limits: Varies by plan
5. Click **"Subscribe"** to confirm

## Step 4: Get Your API Key

1. After subscribing, you'll be taken to the API dashboard
2. Look for a section called **"Header Parameters"** or **"Authentication"**
3. You'll see your **"X-RapidAPI-Key"** - this is your API key!
4. It looks like: `abc123def456ghi789jkl012mno345pqr678stu901vwx234yz`
5. **Copy this key** (you'll need it in the next step)

**Alternative method:**
- Click on your profile icon (top right)
- Go to **"My Apps"** or **"Dashboard"**
- Find **"RapidAPI Key"** - this is your master key
- Copy it

## Step 5: Add API Key to Your Project

1. Open your project in your code editor
2. Find the `.env` file in the root directory
   - If it doesn't exist, create it
3. Add this line to the `.env` file:
   ```
   RAPIDAPI_KEY=your_actual_api_key_here
   ```
   Replace `your_actual_api_key_here` with the key you copied in Step 4

4. **Important:** Make sure `.env` is in `.gitignore` (don't commit your API key!)

## Step 6: Restart Your Dev Server

1. Stop your current dev server (press `Ctrl+C` in the terminal)
2. Start it again:
   ```bash
   pnpm dev
   ```
   or
   ```bash
   npm run dev
   ```

## Step 7: Test It!

1. Open your browser to **http://localhost:9201**
2. The app should now load real arrest records!
3. If you see mock data, check:
   - Is the API key correct in `.env`?
   - Did you restart the server?
   - Check browser console (F12) for any errors

## Troubleshooting

### "Rate limit exceeded"
- You've used your free tier quota
- Wait for the monthly reset, or upgrade to a paid plan

### "API key not configured"
- Make sure `.env` file exists
- Make sure `RAPIDAPI_KEY=...` is in the file
- Make sure you restarted the server after adding the key

### "Invalid API key"
- Double-check you copied the entire key
- Make sure there are no extra spaces
- Try regenerating the key in RapidAPI dashboard

### Still seeing mock data?
- Open browser console (F12)
- Look for error messages
- Check the Network tab to see if API calls are being made

## Next Steps

Once it's working:
- The app will automatically use your API key
- Real arrest records will appear
- You can search and filter by state/county
- Data updates in real-time

## Need Help?

- RapidAPI Support: https://rapidapi.com/support
- Check API status: https://rapidapi.com/jailbase/api/jailbase
- View your usage: Go to RapidAPI Dashboard → My Apps

