// Class News. README.md explains every step.
// The code for the page is ready. You write the parts marked TODO: the requests.
const API = "https://class-news-api.potatai123.workers.dev"; //basic url

// ---------- elements (ready) ----------
const form = document.getElementById("post-form");
const formTitle = document.getElementById("form-title");
const formMessage = document.getElementById("form-message");
const authorInput = document.getElementById("author");
const titleInput = document.getElementById("title");
const textInput = document.getElementById("text");
const submitButton = document.getElementById("submit");
const cancelButton = document.getElementById("cancel");
const refreshButton = document.getElementById("refresh");
const statusBox = document.getElementById("status");
const list = document.getElementById("posts");

// null: the form creates a new post. A number: the form edits this post.
let editingId = null;

// ---------- keys of my posts (ready) ----------
// getKeys() returns an object like { 5: "secret-key", 8: "another-key" }.
function getKeys() {
  return JSON.parse(localStorage.getItem("newsKeys") || "{}");
}

function saveKey(id, key) {
  const keys = getKeys();
  keys[id] = key;
  localStorage.setItem("newsKeys", JSON.stringify(keys));
}

// ---------- Step 1: one function for all requests ----------
async function request(path, options) {
  // TODO 1: fetch API + path with options
  // TODO 2: read the JSON into data
  // TODO 3: if response.ok is false, throw new Error(data.error)
  // TODO 4: return data

  const response = await fetch(API + path, options);
  const data = await response.json()
  if(!response.ok){throw new Error (data.error)}
  else{return data}
}
//testing the function
request('/posts').then(console.log)

// ---------- Step 2: show the posts (GET) ----------
// Ready: builds one element with a text.
function createElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

// Ready: builds the <li> of one post.
function createPost(post) {
  const item = document.createElement("li");
  const date = new Date(post.createdAt).toLocaleString();

  item.append(
    createElement("h3", post.title),
    createElement("p", post.text),
    createElement("small", post.author + " · " + date),
  );

  // Only my own posts have buttons.
  if (getKeys()[post.id]) {
    const actions = document.createElement("div");
    actions.className = "actions";
    actions.append(
      createButton("Edit", "secondary", () => startEdit(post)),
      createButton("Rename", "secondary", () => renamePost(post)),
      createButton("Delete", "danger", () => deletePost(post.id)),
    );
    item.append(actions);
  }

  return item;
}

// Ready: shows an array of posts on the page.
function renderPosts(posts) {
  list.innerHTML = "";
  statusBox.className = "";
  statusBox.textContent = posts.length === 0 ? "No news yet. Write the first one!" : "";

  posts.forEach((post) => list.append(createPost(post)));
}

async function loadPosts() {
  // TODO (Step 2): get the posts with request("/posts") and give them to renderPosts
  // TODO (Step 3): call showLoading() first, then use try / catch with showError

  try{
    showLoading()
    const posts = await request('/posts'); //&delay=5000 --> delay until it loads completely
    renderPosts(posts)
  }catch(e){
    showError('ERROR')
  }

}

// ---------- Step 3: loading and error (ready) ----------
function createButton(text, className, onClick) {
  const button = createElement("button", text);
  button.type = "button";
  button.className = className;
  button.addEventListener("click", onClick);
  return button;
}

function showLoading() {
  list.innerHTML = "";
  statusBox.className = "";
  statusBox.textContent = "Loading...";
}

function showError(message) {
  statusBox.className = "error"; //using className will override the class attribute
  statusBox.textContent = "Error: " + message + " ";
  statusBox.append(createButton("Retry", "secondary", loadPosts));
}

// ---------- Step 4: publish a post (POST) ----------
function sendJson(path, method, body, key) {
  // TODO 1: make headers with "Content-Type": "application/json"
  // TODO 2: if there is a key, add the header "X-Post-Key"
  // TODO 3: return request(path, { method, headers, body }) with the body as JSON text

  const headers = {"Content-Type":"application/json"}

  if (key){
    headers["X-Post-Key"] = key
  }
  return request(path, {method, headers, body: JSON.stringify(body)})


}

async function submitForm(event) {
  event.preventDefault();

  submitButton.disabled = true;
  formMessage.textContent = "";

  const author = authorInput.value;
  const title = titleInput.value;
  const text = textInput.value;

  try {
    // TODO 1: POST { author, title, text } to "/posts" with sendJson
    // TODO 2: save the key with saveKey
    // TODO 3: save the name: localStorage.setItem("newsAuthor", author)
    // (Step 6 adds the PUT for editing here)

    const response = await fetch(API + '/posts', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({author, title, text})
    })

    const data = await response.json()
    saveKey(data.id, data.key);

    resetForm();
    await loadPosts();

  } catch (error) {
    formMessage.textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
}

// ---------- Step 5: delete a post (DELETE) ----------
async function deletePost(id) {
  // TODO 1: ask confirm("Delete this post?"), stop if the answer is false
  // TODO 2: in try: request("/posts/" + id) with method "DELETE" and the header X-Post-Key
  // TODO 3: if editingId is this id, call resetForm()
  // TODO 4: load the posts again; in catch call showError

  if(editingId === id) resetForm()

  try{
    const userConfirmed = confirm("Delete this post?")
    if (userConfirmed){
      await request("/posts/" + id, {
        method: "DELETE", headers: {'X-Post-Key': getKeys()[id]}
      });

      loadPosts()
    }

  }catch(e){
    showError(e)
  }

  //edge case --> 

  



}

// ---------- Step 6: edit a post (PUT) ----------
// Ready: fills the form with the post.
function startEdit(post) {
  editingId = post.id;
  formTitle.textContent = "Edit post";
  submitButton.textContent = "Save";
  cancelButton.hidden = false;
  authorInput.disabled = true;

  authorInput.value = post.author;
  titleInput.value = post.title;
  textInput.value = post.text;
  titleInput.focus();
}

// Ready: makes the form new again.
function resetForm() {
  editingId = null;
  formTitle.textContent = "New post";
  submitButton.textContent = "Publish";
  cancelButton.hidden = true;
  authorInput.disabled = false;

  authorInput.value = localStorage.getItem("newsAuthor") || "";
  titleInput.value = "";
  textInput.value = "";
  formMessage.textContent = "";
}

// ---------- Step 7: rename a post (PATCH) ----------
async function renamePost(post) {
  // TODO 1: ask prompt("New title:", post.title), stop if the answer is null
  // TODO 2: in try: PATCH only { title } with sendJson and the key, then load the posts
  // TODO 3: in catch call showError

  const title = prompt("New title:", post.title)
  if(title === null) return;

   try{
    await sendJson("/posts/" + post.id, "PATCH", {title}, getKeys()[post.id])
    await loadPosts();

   }catch(e){
    showError(error.message);
   }
}

// ---------- events and start (ready) ----------
refreshButton.addEventListener("click", loadPosts);
form.addEventListener("submit", submitForm);
cancelButton.addEventListener("click", resetForm);

resetForm();
loadPosts();
