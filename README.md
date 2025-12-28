# URL Shortener 🔗

A simple URL shortener built with Node.js, Express, and MongoDB.

## Features
- Shorten long URLs
- Redirect to original URL
- Track click count
- REST API based

## Tech Stack
- Node.js
- Express.js
- MongoDB
- Mongoose

### Turn on the MongoDB server and run the server.js using "node server"

#### Create Short URL

POST `/shorten` 
Example

```Request Body (json)
{
  "longUrl": "https://github.com/abdulazees1111s"
}
```

``` Responce 
{
  "shortUrl": "http://localhost:5000/Ab3xYz" 
}
```
