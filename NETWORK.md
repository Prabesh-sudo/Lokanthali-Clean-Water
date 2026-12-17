# NETWORK.md – Unit 1 Network Analysis

Complete this file only after publishing the site to GitHub Pages and testing your own live website. Replace every square-bracket placeholder with your real DevTools observations and add your own screenshots.

## 1. My live page URL

https://prabesh-sudo.github.io/Lokanthali-Clean-Water/

## 2. Full anatomy of the URL

- Scheme: `https`
- Host: `[prabesh-sudo].github.io`
- Path: `/[Lokanthali-Clean-Water]/`
- Query string: `[none]`

## 3. Page request

1. Record:
   - Request URL: [
     https://prabesh-sudo.github.io/Lokanthali-Clean-Water/
   - Request method: [GET]
   - Status code: [304 Not Modified]
2. Screenshot:![Page request](screenshots/Page-request.png)

## 4. data.json request

1. Record:
   - Request URL: [
     https://prabesh-sudo.github.io/Lokanthali-Clean-Water/data.json]
   - Request method: [GET]
   - Status code: [200 OK (from disk cache)]
2. Screenshot: ![JSON Screenshot](screenshots/Data.json.png)

## 5. Three response headers

Copy three response-header names and values from your own Network panel. Explain them in your own words.

| Header                | Actual value from DevTools        | Meaning |
| --------------------- | --------------------------------- | ------- |
| Content-Type          | [application/json; charset=utf-8] |
| Cache-Control         | [max-age=600]                     |
| ETag or Last-Modified | [W/"6b226bba-1077"]               |

## 6. What happens on a second load?

![Second Load Screenshot](screenshots/second-load.png)

My observation: [After the reload the main html file is set to be 304 not modified and the size of the data.json is 0.1kb and the remaining others is set to be 0.2kb.]

## 7. DNS lookup

Open Command Prompt / PowerShell / Terminal and run:

```bash
nslookup [prabesh-sudo].github.io
```

Paste the actual output below and explain that DNS translates the host name into IP address information used to locate the server.

```The output:
Server:  one.one.one.one
Address:  1.1.1.1

Non-authoritative answer:
DNS request timed out.
    timeout was 2 seconds.
Name:    prabesh-sudo.github.io
Addresses:  185.199.108.153
          185.199.110.153
          185.199.111.153
          185.199.109.153

## 8. Is this website static or dynamic?
This project is hosted as a static GitHub Pages site because the HTML, CSS, JavaScript and JSON files are served as files and there is no server-side application or database processing requests. The page has client-side interactivity: JavaScript filters and sorts records in the browser and localStorage saves favourites and user-added records on that device. Client-side interactivity does not make the hosting platform a server-rendered dynamic website.

```
