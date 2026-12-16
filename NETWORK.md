# NETWORK.md – Unit 1 Network Analysis

Complete this file only after publishing the site to GitHub Pages and testing your own live website. Replace every square-bracket placeholder with your real DevTools observations and add your own screenshots.

## 1. My live page URL
`https://romanshabhattarai-art.github.io/Lokanthali-Clean-Water/

## 2. Full anatomy of the URL
- Scheme: `https`
- Host: `[romanshabhattarai-art].github.io`
- Path: `/[Lokanthali-Clean-Water]/`
- Query string: `[none]`

## 3. Page request
1. Open the live site in Chrome.
2. Press F12 and open the **Network** tab.
3. Reload the page.
4. Select the request for the page/document.
5. Record:
   - Request URL: [
   https://romanshabhattarai-art.github.io/Lokanthali-Clean-Water/]
   - Request method: [GET]
   - Status code: [304 Not Modified]
6. Screenshot: `![Screenshot](image.png)`

## 4. data.json request
1. In Network, select the `data.json` request.
2. Record:
   - Request URL: [
   https://romanshabhattarai-art.github.io/Lokanthali-Clean-Water/data.json]
   - Request method: [GET]
   - Status code: [200 OK (from disk cache)]
3. Screenshot: `s![Json Screenshot]](image-1.png)`

## 5. Three response headers
Copy three response-header names and values from your own Network panel. Explain them in your own words.

| Header | Actual value from DevTools | Meaning |
|---|---|---|
| Content-Type | [application/json; charset=utf-8

] | Describes the type/format of the response content. |
| Cache-Control | [max-age=600
] | Gives browser or intermediary caching instructions. |
| ETag or Last-Modified | [W/"6b226bba-1077"] | Helps a browser check whether a cached resource has changed. |

Do not assume these exact headers will appear; use the headers actually shown by your live site.

## 6. What happens on a second load?
Reload the page and inspect the page and `data.json` requests. Record whether the response is `304 Not Modified`, `200` with a cache indication, or another result. Attach a screenshot as `screenshots/second-load.png`.

My observation: [After the reload data.json requests is different with the status of 304 and the size of the data.json is 0.1kb.]

## 7. DNS lookup
Open Command Prompt / PowerShell / Terminal and run:

```bash
nslookup [romanshabhattarai-art].github.io
```

Paste the actual output below and explain that DNS translates the host name into IP address information used to locate the server.

```The output:
[Server:  dev.opt
Address:  192.168.18.1

Non-authoritative answer:
Name:    romanshabhattarai-art.github.io
Addresses:  2606:50c0:8001::153
          2606:50c0:8002::153
          2606:50c0:8003::153
          2606:50c0:8000::153
          185.199.111.153
          185.199.108.153
          185.199.109.153
          185.199.110.153]
```

## 8. Is this website static or dynamic?
This project is hosted as a static GitHub Pages site because the HTML, CSS, JavaScript and JSON files are served as files and there is no server-side application or database processing requests. The page has client-side interactivity: JavaScript filters and sorts records in the browser and localStorage saves favourites and user-added records on that device. Client-side interactivity does not make the hosting platform a server-rendered dynamic website.

## 9. Screenshots checklist
- [ ] `![page-request](image2.png)`
- [ ] `![data.json](image3.png)`
- [ ] `![second-load](image4.png)`
- [ ] `![nslookup](image5.png)`
