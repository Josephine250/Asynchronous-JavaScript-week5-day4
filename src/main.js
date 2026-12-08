const $ = (selector) => document.querySelector(selector)

// 4. Reusable helper
async function getJSON(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Request failed: ${response.status}`)
  return response.json()
}

function el(tag, text = "", className = "") {
  const node = document.createElement(tag)
  node.textContent = text
  node.className = className
  return node
}

// 5. Random quote
$("#quote-btn").addEventListener("click", async () => {
  const btn = $("#quote-btn")
  const output = $("#quote")
  btn.disabled = true
  output.textContent = "Loading…"
  try {
    const { quote, author } = await getJSON("https://dummyjson.com/quotes/random")
    output.textContent = `“${quote}” (${author})`
  } catch (err) {
    output.textContent = `Could not load a quote: ${err.message}. Please try again.`
  } finally {
    btn.disabled = false
  }
})

// 6. Product grid
async function loadProducts() {
  const grid = $("#products")
  const status = $("#products-status")
  status.textContent = "Loading products…"
  grid.replaceChildren(
    ...Array.from({ length: 12 }, () => el("li", "", "h-56 animate-pulse rounded-lg bg-slate-200"))
  )
  try {
    await new Promise((resolve) => setTimeout(resolve, 3000)) // temporary, for testing
    const { products } = await getJSON("https://dummyjson.com/products?limit=12")
    const cards = products.map(({ title, price, thumbnail, rating }) => {
      const card = el("li", "", "rounded-lg border bg-white p-3")
      const img = el("img", "", "h-36 w-full object-contain")
      img.src = thumbnail
      img.alt = title
      card.append(img, el("h3", title, "font-medium"), el("p", `$${price}`), el("p", `Rating: ${rating} / 5`, "text-sm text-slate-600"))
      return card
    })
    grid.replaceChildren(...cards)
    status.textContent = cards.length ? "" : "No products found."
  } catch (err) {
    grid.replaceChildren()
    status.textContent = `Could not load products: ${err.message}. Refresh to try again.`
  }
}

// 7. Kigali weather
async function loadWeather() {
  const output = $("#weather")
  try {
    const { current, current_units } = await getJSON(
      "https://api.open-meteo.com/v1/forecast?latitude=-1.94&longitude=30.06&current=temperature_2m"
    )
    output.textContent = `${current.temperature_2m}${current_units.temperature_2m} right now`
  } catch (err) {
    output.textContent = `Could not load the weather: ${err.message}. Refresh to try again.`
  }
}

// 8 and 9. Parallel requests
const USERS = "https://jsonplaceholder.typicode.com/users"
const POSTS = "https://jsonplaceholder.typicode.com/posts"

// posts is null when that request failed
function renderUsers(users, posts) {
  $("#users").replaceChildren(
    ...users.map(({ id, name }) => {
      const count = posts ? `${posts.filter((p) => p.userId === id).length} posts` : "post count unavailable"
      return el("li", `${name}: ${count}`, "rounded border bg-white p-3")
    })
  )
}

// 8. Promise.all: everything is required
$("#all-btn").addEventListener("click", async () => {
  const status = $("#users-status")
  status.textContent = "Loading…"
  $("#users").replaceChildren()
  try {
    const [users, posts] = await Promise.all([getJSON(USERS), getJSON(POSTS)])
    renderUsers(users, posts)
    status.textContent = `Loaded ${users.length} users.`
  } catch (err) {
    status.textContent = `Something went wrong: ${err.message}. Please try again.`
  }
})

// 9. Promise.allSettled with a deliberately broken URL
$("#settled-btn").addEventListener("click", async () => {
  const status = $("#users-status")
  status.textContent = "Loading…"
  $("#users").replaceChildren()
  const [users, posts] = await Promise.allSettled([getJSON(USERS), getJSON(`${POSTS}-broken`)])

  if (users.status === "rejected") {
    status.textContent = `Could not load users: ${users.reason.message}`
    return
  }
  renderUsers(users.value, posts.status === "fulfilled" ? posts.value : null)
  status.textContent = posts.status === "rejected" ? `Posts failed: ${posts.reason.message}` : "Loaded everything."
})

loadProducts()
loadWeather()