# COSS Emerging Scholars · 2027–28

The committee site reads the nine tabs in the 2027–28 faculty response workbook. It groups responses by applicant name and records each submitted review in a dedicated **Reviews 2027-28** tab. The repository contains the website and the Google Apps Script adapter. It contains no faculty responses or credentials.

## Connect the 2027 workbook

1. Open the **27-28 Emerging Scholars Faculty Application (Responses)xlsx.xlsx** workbook in Google Sheets and choose **File → Save as Google Sheets**. If you already have a native Google Sheets copy of the nine-tab 2027–28 workbook, open that copy.
2. In that workbook, choose **Extensions → Apps Script**. Paste the contents of `apps-script/Code.gs` into the script editor and save. Choose **setup2027** in the function selector and click **Run**. Authorize it as the workbook owner. The execution log should report **11 applications**. The script adds a **Reviews 2027-28** tab with a header row. You can rerun setup without clearing reviews.
3. In Apps Script, open **Project Settings → Script properties** and copy the generated **APPS_SCRIPT_TOKEN**. Keep it for Vercel.
4. In Apps Script, choose **Deploy → New deployment → Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone** so the Vercel server can contact it. Deploy and copy the web app URL ending in `/exec`. The script checks the secret token on every request. The workbook's Drive sharing settings control who can open it directly. If your Workspace administrator disables anonymous Apps Script web apps, this deployment method needs administrator help.

## Publish the updated site on Vercel

1. In the existing [CES2026 repository](https://github.com/danielkim-hash/CES2026), create a branch named `2027-review`. In a local checkout, copy the **contents** of this source folder into the repository root, commit the changes and push the branch. The same root should contain `app/`, `apps-script/` and `package.json`. GitHub's **Add file → Upload files** is another way to put these files on the branch. Upload the extracted folders and files, not the ZIP. Keep the response workbook and private HTML preview out of the repository.
2. In the [existing Vercel project](https://vercel.com/danny-kims-projects/ces-2026), configure the **Preview** environment for the new branch. Under **Settings → Environment Variables**, enter the three server-side variables below. Redeploy the branch after changing them.

   | Variable | Value |
   | --- | --- |
   | `APPS_SCRIPT_URL` | The new 2027 web app URL ending in `/exec` |
   | `APPS_SCRIPT_TOKEN` | The generated secret from the new script’s properties |
   | `REVIEWER_ACCESS_CODE` | A long, unique passphrase chosen for the committee |

   The committee needs only the reviewer access code. The updated app fetches the roster directly on the server, so the prior `NEXT_PUBLIC_BASE_URL` setting is unnecessary.
3. Open the preview URL in a private browser window. Sign in and check that **11 applicants** appear. Open a dossier and check its project description, mentorship, recruitment statement, qualifications and skills. To test the write path, submit a clearly labeled test review, verify its single row in **Reviews 2027-28**, and remove only that test row before committee use.
4. To switch the existing public address to the 2027–28 cycle, set the same three values in the project's **Production** environment, merge the verified branch into the production branch, and let Vercel build a fresh deployment. Existing deployments retain the environment variables they were built with. Open the production address and repeat the sign-in and roster checks before distributing it.

## Local run

Copy `.env.example` to `.env.local` and fill the three values above. Use `npm ci` and `npm run dev`, then open `http://localhost:3000`. For a production build, run `npm run build`. The source retains the Next.js version and dependencies in the provided lockfile.

## How the data and review forms work

The **Applicant Details** tab provides identity, department, rank, project type and duration, contact information and IRB responses. The remaining eight tabs provide the project title, keywords, description, mentorship philosophy, student recruitment statement, preferred qualifications, required qualifications and acquired skills. The importer trims tab names, matches first and last names across sheets, and detects duplicate or missing matches. It keeps responses as written. The portal displays submitted IRB links and honors the original Drive document permissions.

The eight rubric weights, in order, are **8, 14, 14, 12, 14, 16, 12 and 10**. The total equals the sum of each weight multiplied by its 1–5 rating and divided by five. Each review stores the reviewer, applicant, recommendation, comments, total, eight raw scores and a submission ID. The server checks the cycle and applicant identity before saving. Retrying the same submission from the open form uses the same ID.

The downloadable private preview is a separate local file. Opening it or experimenting with its scoring controls does not submit a review.
