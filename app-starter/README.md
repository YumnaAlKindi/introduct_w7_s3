# Class News

Build a news board for the class. Everyone sees all posts. You can edit and delete only your own.

See how your app should work: https://class-news-api.potatai123.workers.dev/app (open the **Network** tab and watch the requests).

## How to work

- Write your code in `script.js`, under the comment of each step. Do not change `index.html` and `styles.css`.
- Open `index.html` with Live Server. Keep the Console open (`F12`).
- Do the steps in order. Do not start a step before the **Check** of the previous one works.
- Stuck? Look at the Console first, then at the **Network** tab: method, status, request body and response.

## The API

Address: `https://class-news-api.potatai123.workers.dev`

Full docs, where you can try every request: https://class-news-api.potatai123.workers.dev/docs

| Request | What to send | What you get |
|---|---|---|
| `GET /posts` | nothing | an array of posts, newest first |
| `POST /posts` | `{ author, title, text }` | the new post and its secret `key` |
| `PUT /posts/5` | `{ title, text }` and the key | the changed post |
| `PATCH /posts/5` | only `{ title }` or `{ text }`, and the key | the changed post |
| `DELETE /posts/5` | the key | `{ deleted: 5 }` |

- A post looks like `{ id, author, title, text, createdAt, updatedAt }`.
- The key goes in the header `X-Post-Key`.
- An error looks like `{ error: "message" }` with a status such as `400`, `401`, `403` or `404`.
- The board is public. Do not write private things. Be kind.

## What is ready in script.js

The code that draws the page is ready. You write the **requests**: look for `TODO` in `script.js`.

| Ready | What it does |
|---|---|
| `getKeys()`, `saveKey(id, key)` | keep the keys of your posts in the browser |
| `createPost(post)`, `renderPosts(posts)` | show the posts, with buttons on your own posts |
| `showLoading()`, `showError(message)` | the loading text and the error with **Retry** |
| `startEdit(post)`, `resetForm()` | switch the form between "new post" and "edit" |
| event listeners at the end | connect the form and the buttons, load the posts |

Read the ready functions before you start: you call them in your code.

---

## Step 0: Look at the API

1. Open `https://class-news-api.potatai123.workers.dev/posts` in the browser.
2. Open the docs page, open `GET /posts` and press **Execute**.

**Check:** you see JSON (an empty board is `[]`).

---

## Step 1: `request(path, options)`

Every request in the app uses this function.

1. `const response = await fetch(API + path, options);`
2. `const data = await response.json();`
3. If `response.ok` is `false`: `throw new Error(data.error);`
4. Return `data`.

**Check:** add `request("/posts").then(console.log);` at the end of the file. The Console shows an array. Then delete this line.

---

## Step 2: Show the posts (GET)

In `loadPosts`:

1. Get the posts with `await request("/posts")`.
2. Give them to `renderPosts`.

**Check:** you see the posts from the board, or "No news yet".

---

## Step 3: Loading and error

Change `loadPosts`:

1. Call `showLoading()` first.
2. Put your two lines from Step 2 into `try`.
3. In `catch (error)` call `showError(error.message)`.

**Check:** write `"/posts?delay=2000"`: you see "Loading...". Then write `"/posts?fail=1"`: you see the error and Retry. Put `"/posts"` back.

---

## Step 4: Publish a post (POST)

**4.1** `sendJson(path, method, body, key)`:

1. `const headers = { "Content-Type": "application/json" };`
2. If there is a `key`: `headers["X-Post-Key"] = key;`
3. Return `request(path, { method, headers, body: JSON.stringify(body) })`.

**4.2** In `submitForm`, inside `try`, before `resetForm()`:

1. `const post = await sendJson("/posts", "POST", { author, title, text });`
2. Save the key: `saveKey(post.id, post.key);`. You get the key only once.
3. Save the name: `localStorage.setItem("newsAuthor", author);`

**Check:** your post appears at the top, with three buttons. Your name stays after a page reload. Type only spaces as the title: you see the error from the server.

---

## Step 5: Delete your post (DELETE)

In `deletePost(id)`:

1. If `confirm("Delete this post?")` is `false`, `return`.
2. In `try`: call `request("/posts/" + id, ...)`. The second argument has the method `"DELETE"` and `headers` with `"X-Post-Key": getKeys()[id]`.
3. If `editingId === id`, call `resetForm()`.
4. `await loadPosts();`
5. In `catch`: `showError(error.message)`.

**Check:** delete one of your posts.

---

## Step 6: Edit your post (PUT)

The **Edit** button already fills the form. One form now does two jobs, and `editingId` says which one: `null` means a new post, a number means edit.

In `submitForm`:

1. Add `if (editingId === null) { ... } else { ... }`.
2. Move your `POST` code from Step 4 into the first block.
3. In `else`: send `PUT` to `"/posts/" + editingId` with `{ title, text }` and the key `getKeys()[editingId]`. Use `sendJson`.

**Check:** edit a post and save: the post changes, and no new post appears. Press Edit and then Cancel: the form is empty.

---

## Step 7: Rename (PATCH)

In `renamePost(post)`:

1. `const title = prompt("New title:", post.title);`
2. If `title === null`, `return`.
3. In `try`: send `PATCH` to `"/posts/" + post.id` with only `{ title }` and the key. Then `await loadPosts();`
4. In `catch`: `showError(error.message)`.

**Check:** only the title changes. Look at the request in the **Network** tab. Why is this `PATCH` and not `PUT`?

---

## More ideas

- Show only your posts, with a checkbox.
- Add a search by title.
- Show "edited" next to a post when `updatedAt` differs from `createdAt`.

## Submit

Commit and push your work, and send the link to your GitHub repository.
