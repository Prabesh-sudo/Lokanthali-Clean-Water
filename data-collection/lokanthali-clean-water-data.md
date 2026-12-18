# Lokanthali Clean Water – Water Supply Dataset

**Study area:** Madhyapur Thimi Municipality, Bhaktapur District, Nepal  
**Data checked:** 10–15 December 2026

This table presents the water-supply records provided in the CSV data.

| Record ID | Area                 | Ward | Source type        | Price                          | Supply days                 | Supply time             | Duration (hours) | Availability                                                  | Checked date | Source note      | Notes                                              |
| --------- | -------------------- | ---: | ------------------ | ------------------------------ | --------------------------- | ----------------------- | ---------------: | ------------------------------------------------------------- | ------------ | ---------------- | -------------------------------------------------- |
| F01       | Lokanthali Chowk     |    1 | Municipal Tap      | As per the unit                | Sunday, Wednesday           | 6:00–8:00 AM            |                2 | Regular                                                       | 2026-12-10   | Shopkeeper       | Sometimes the water cuts off before time           |
| F02       | Manohara Planning    |    2 | Jar                | Rs 45 per jar                  | Everyday as per requirement | No fixed time           |                1 | Regular                                                       | 2026-12-10   | Sabita Bhandari  | The jars are dirty                                 |
| F03       | Basuki Colony        |    1 | Community Tap      | As per the unit                | Tuesday, Friday             | 6:00–8:00 AM            |                2 | Irregular                                                     | 2026-12-11   | Community Person | —                                                  |
| F04       | Ananda Dole          |    1 | Municipal Tap      | As per the unit                | Daily                       | 5:00–7:00 AM            |                2 | Regular                                                       | 2026-12-11   | Watchman         | Poor utilization of resource                       |
| F05       | Mayur Tol            |    1 | Tanker             | Rs 2500                        | As per requirement          | 10:00–11:00 AM          |                1 | As needed                                                     | 2026-12-12   | Cafe Owner       | —                                                  |
| F06       | Sangam Chowk         |    1 | Jar                | Rs 50 per jar                  | As needed                   | Depends on availability |                1 | Regular                                                       | 2026-12-12   | Shopkeeper       | Sometimes the jar truck does not come on time      |
| F07       | Nirwachan Chowk      |    1 | Community Tap      | As per the unit                | Monday and Friday           | 7:00–8:00 AM            |                1 | Regular                                                       | 2026-12-12   | Sujan Bhattarai  | Water needs to be boiled                           |
| F08       | Sachet Marga Tole    |    2 | Municipal Tap      | As per the unit                | Tuesday                     | 5:00–7:00 AM            |                2 | Regular                                                       | 2026-12-13   | Parlour Owner    | —                                                  |
| F09       | Aakash Marga Tole    |    1 | Community Tap      | As per the unit                | Daily                       | 6:00–8:00 AM            |                2 | Regular                                                       | 2026-12-13   | In person        | —                                                  |
| F10       | Adarsha Sagbari Tole |    3 | Tanker             | Rs 1800                        | As needed                   | Depends on availability |                1 | Irregular                                                     | 2026-12-13   | Colony Member    | Tanker prices are not fixed                        |
| F12       | Dibya Darshan Tol    |    3 | Jar                | Rs 50 per jar                  | As needed                   | As needed               |                — | Interrupted                                                   | 2026-12-14   | Shopkeeper       | Jar truck does not come on time and jars are dirty |
| F13       | Ramailo Chowk        |    1 | Municipal Tap      | As per the unit                | Monday, Thursday            | 5:00–8:00 AM            |                3 | Regular                                                       | 2026-12-14   | In person        | —                                                  |
| F14       | Manohara Community   |    2 | Community Tap      | As per the unit                | Daily                       | 8:00–9:00 AM            |                1 | Regular                                                       | 2026-12-15   | Community Member | —                                                  |
| F15       | API Colony           |    2 | Jar, Municipal Tap | Rs 45 per jar, As per the unit | Tuesday, Friday             | 6:00–9:00 AM            |                3 | Jar is taken as per the requirement, Municipal tap is regular | 2026-12-15   | Colony Member    | —                                                  |

## Data notes

- The original CSV uses `Null` or empty values for some notes. These are shown as an em dash (`—`) in this Markdown table to indicate that no note was supplied.
- F12 has `null` for `duration_hours`; it is shown as `—`.
- In F13, `Monday, Thursday` is treated as one `supply_days` value.
- In F15, `Tuesday, Friday` is treated as one `supply_days` value. The combined source types, price, and availability are kept together in their respective columns.
- The CSV row for F15 contains commas inside several fields. Those fields should be enclosed in double quotes in the CSV to keep the columns aligned.
- Record IDs jump from F10 to F12 because no F11 record was included in the supplied data.

## Recommended CSV corrections

To prevent commas inside a field from shifting the columns, use quotation marks around these values in the CSV:

```csv
F13,Ramailo Chowk,1,Municipal tap,As per the unit,"Monday, Thursday",5:00-8:00 AM,3,Regular,2026-12-14,In person,Null
F15,API Colony,2,"Jar,Municipal Tap","Rs 45 per jar,As per the unit","Tuesday, Friday",6:00-9:00 AM,3,"Jar is taken as per the requirement, Municipal tap is regular",2026-12-15,Colony Member,Null
```
