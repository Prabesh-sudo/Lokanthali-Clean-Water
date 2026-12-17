# Lokanthali Water Watch

**Assignment 1: SDG Local Impact Site**  
**Subject:** Web Technology (BIT60124)  
**College:** Phoenix College of Management  
**SDG:** Goal 6 – Clean Water and Sanitation  
**Study area:** Ward 1, Lokanthali, Madhyapur Thimi Municipality, Bhaktapur, Nepal

## Project overview

Lokanthali Water Watch is a one-page community information website. It is designed to display locally collected information about water sources, supply days, supply times, duration and reported availability.

## Who it helps

The site is intended to help residents of Ward 1 compare community-reported water information and submit verified updates.

## Features

- Reads records from `data.json` using `fetch()`.
- Builds record cards with JavaScript DOM methods and template literals.
- Case-insensitive text search.
- Water-source category filter.
- Sorts records by supply duration in both directions.
- Summary values calculated using `reduce()`.
- Saves favourites and user-added records in `localStorage`.
- Validates the report form and displays field-level errors.
- Uses event delegation for favourite-button clicks.
- Responsive mobile-first layout using Flexbox and CSS Grid.
- Uses semantic HTML and keyboard-visible focus styles.

## Technology

Only HTML5, CSS3 and plain JavaScript (ES6+) are used. No frameworks or libraries.

## Run locally

1. Open this folder in Visual Studio Code.
2. Install/enable the Live Server extension if it is not already installed.
3. Right-click `index.html` and choose **Open with Live Server**.
4. Do not double-click `index.html`; browsers normally block `fetch()` from a `file://` page.
5. Add verified local records using the form.

## Important data note

`data.json` starts as an empty array intentionally. The assignment requires the student to collect at least 15 real records personally. Do not invent water supply times, days, duration or availability. Add only information that you personally checked, and document each record in `sources.md`. Records entered through the form are saved in that browser's `localStorage`; copy verified records into `data.json` before submitting the repository so the project has its own 15+ records.

## Publish

Push the project to a public GitHub repository and enable GitHub Pages from **Settings → Pages → Deploy from a branch → main → /(root)**. The live URL will be `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.

## Official background sources

- Madhyapur Thimi Municipality Ward Profile: https://www.madhyapurthimimun.gov.np/en/ward-profile
- KUKL water distribution schedules: https://kukl.org.np/downloads
- KUKL/JICA water quality monitoring information: https://kukl-jica.sakura.ne.jp/water_quality.html

These are background references. They do not replace the student's own 15-record field research.

## Project Screenshot

![Lokanthali Water Watch](screenshots/Lighthouse.png)

## Water Data Collection

The website loads water supply information from data.json
using JavaScript fetch() and displays the records dynamically.

The collected information includes:

- Record ID
- Area / Tole
- Ward
- Water source type
- Supply days
- Supply time
- Supply duration
- Availability
- Date checked
- Source and additional notes

A minimum of 15 locally verified records is included
in the project data.

## Run the Website

1. Open the project folder in VS Code.
2. Open index.html.
3. Select Open with Live Server.
4. Navigate to Water Information Records.
5. Test searching, filtering and sorting.
6. Test adding a new record.
7. Test the favourites feature.
