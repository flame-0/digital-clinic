# digital clinic

data collection tool and analytics dashboard for digital literacy surveys in marginalized communities, gathers internet usage, gadget access, online safety issues, and help needed to inform what to teach

## features
- **collect**: form for enumerators to input respondent data (gadgets, internet connection, apps, scam experiences, help needed)
- **dashboard**: live analytics fetching directly from the google sheet, displaying demographics, online issues breakdown, and recommended teaching priorities
- **privacy-focused**: the public dashboard payload strips out all PII (names, addresses) at the apps script level
- **recommendations**: auto-generates top 3 teaching priorities based on what respondents say they need help with

## stack
- vite + react (typescript)
- tailwind css v4
- shadcn/ui
- lucide-react + recharts

## setup

```bash
npm install
npm run dev
```

create a `.env` file:

```
VITE_GOOGLE_SCRIPT_URL=your_google_apps_script_url
```

## google sheets backend (apps script)

the entire backend is powered by a single google sheet and a google apps script

1. create a new google sheet
2. go to **extensions > apps script**
3. paste the contents of `google-apps-script.gs` into `Code.gs`
4. click **deploy > new deployment > web app**
5. set "execute as" to **me** and "who has access" to **anyone**
6. click **deploy** and copy the resulting url into your `.env` file
7. make sure column F (`internet_users_at_home`) is formatted as **plain text** so google sheets doesn't auto-convert "1-2" and "3-5" into dates

*note: if you update the apps script later, you **MUST** select "new deployment" for changes to take effect*

## survey fields

```
pangalan, edad, tirahan, kabuhayan,
internet_users_at_home, gadgets, internet_connection,
apps_used, gambling, online_issues, help_needed
```
