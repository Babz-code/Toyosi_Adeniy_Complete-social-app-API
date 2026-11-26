# Social App API

REST API for a social platform, built with Node.js, Express and MongoDB. Users can sign up, publish posts, like posts, follow other users, and browse a paginated, searchable feed.

**Live API:** https://babz-code.github.io/Toyosi_Adeniy_Complete-social-app-API)

## Features
- JWT authentication (sign-up, sign-in, tokens expire after 1 hour)
- Posts with draft and published states, and owner-only edit and delete
- Likes with duplicate prevention
- Follow and unfollow with rules against self-follows and duplicates
- Feed with pagination (20 per page), search by author, title and tags, and sorting by likes, comments or date
- Logged-out users can read published posts
- Automated tests for all endpoints (23 passing)

## Tech Stack
Node.js, Express, MongoDB, JWT, jest, deployed on Render

## Run locally
```bash
git clone (https://github.com/Babz-code/Toyosi_Adeniy_Complete-social-app-API.git)
cd Toyosi_Adeniy_Complete-social-app-API
npm install
npm start
```
Create a `.env` file with `PORT`, `MONGO_URI` and `JWT_SECRET`.

## Author
Toyosi Adeniyi | www.linkedin.com/in/toyosi-adeniyi-6b3b221b3
